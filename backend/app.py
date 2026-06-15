import os
import re
import time
import hashlib
import threading
import concurrent.futures
import datetime as dt_mod
from datetime import datetime

from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from bs4 import BeautifulSoup

app = Flask(__name__)

# Restrict CORS to your production domain; allow localhost for development
allowed_origins = os.environ.get(
    'CORS_ORIGINS',
    'http://127.0.0.1:5500,http://localhost:5500,https://mptigersafari.in'
).split(',')
CORS(app, origins=allowed_origins)

class SimpleCache:
    """Thread-safe in-memory cache with TTL."""

    def __init__(self, ttl=180):  # 3 minutes TTL
        self.cache = {}
        self.ttl = ttl
        self._lock = threading.Lock()

    def get(self, key):
        with self._lock:
            if key in self.cache:
                value, timestamp = self.cache[key]
                if time.time() - timestamp < self.ttl:
                    return value
                else:
                    del self.cache[key]
            return None

    def set(self, key, value):
        with self._lock:
            # Prevent memory leak by cleaning up expired keys when cache grows
            if len(self.cache) > 1000:
                now = time.time()
                self.cache = {
                    k: v for k, v in self.cache.items()
                    if now - v[1] < self.ttl
                }
            self.cache[key] = (value, time.time())

data_cache = SimpleCache(ttl=180)

# Session for maintaining cookies and retries

session = requests.Session()
retry_strategy = Retry(
    total=3,
    status_forcelist=[429, 500, 502, 503, 504],
    allowed_methods=["HEAD", "GET", "OPTIONS", "POST"],
    backoff_factor=1
)
adapter = HTTPAdapter(max_retries=retry_strategy)
session.mount("https://", adapter)
session.mount("http://", adapter)

# Load proxies from environment if available
http_proxy = os.environ.get("HTTP_PROXY") or os.environ.get("http_proxy")
https_proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
if http_proxy or https_proxy:
    session.proxies = {
        "http": http_proxy,
        "https": https_proxy,
    }

session.headers.update({
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
})



def _create_scrape_session():
    """Create a fresh requests.Session with retry strategy for scraping.
    Each thread should use its own session to avoid cookie jar races."""
    s = requests.Session()
    retry_strategy = Retry(
        total=3,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["HEAD", "GET", "OPTIONS", "POST"],
        backoff_factor=1
    )
    adapter = HTTPAdapter(max_retries=retry_strategy)
    s.mount("https://", adapter)
    s.mount("http://", adapter)

    http_proxy = os.environ.get("HTTP_PROXY") or os.environ.get("http_proxy")
    https_proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    if http_proxy or https_proxy:
        s.proxies = {"http": http_proxy, "https": https_proxy}

    s.headers.update({
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
    })
    return s


def fetch_live_data(park_id, date_str, shift, ticket_type='N'):
    """
    Attempt to scrape live data from MPOnline.
    Uses a per-call session for thread safety.
    Retries are handled by the HTTPAdapter retry strategy — no manual retry loop.
    """
    url = f"https://forest.mponline.gov.in/Search.aspx?park={park_id}"
    scrape_session = _create_scrape_session()

    try:
        # 1. GET request to fetch hidden tokens
        res = scrape_session.get(url, timeout=15)
        soup = BeautifulSoup(res.text, 'html.parser')

        viewstate = soup.find('input', {'name': '__VIEWSTATE'})
        viewstategen = soup.find('input', {'name': '__VIEWSTATEGENERATOR'})
        eventval = soup.find('input', {'name': '__EVENTVALIDATION'})

        if not viewstate:
            print(f"Failed to find __VIEWSTATE for park {park_id}. Server might be busy.")
            return None

        # 2. Format date (MPOnline expects e.g., 'Sun, 24 May 2026')
        formatted_date = date_str
        date_variants = [date_str]
        try:
            dt = datetime.strptime(date_str, '%Y-%m-%d')
            formatted_date = dt.strftime('%a, %d %b %Y')
            date_variants.append(formatted_date)
            # Add non-zero padded day variants
            date_variants.append(f"{dt.day} {dt.strftime('%b %Y')}")
            date_variants.append(f"{dt.strftime('%a')}, {dt.day} {dt.strftime('%b %Y')}")
        except ValueError:
            pass

        # 3. POST request
        payload = {
            '__VIEWSTATE': viewstate.get('value', ''),
            '__VIEWSTATEGENERATOR': viewstategen.get('value', '') if viewstategen else '',
            '__EVENTVALIDATION': eventval.get('value', '') if eventval else '',
            'ctl00$ContentPlaceHolder1$Seat': ticket_type,  # 'N' for Full Vehicle, 'S' for Single Seat
            'ctl00$ContentPlaceHolder1$txtdate': formatted_date,
            'ctl00$ContentPlaceHolder1$btnshow.x': '20',
            'ctl00$ContentPlaceHolder1$btnshow.y': '20'
        }

        post_res = scrape_session.post(url, data=payload, timeout=20)
        post_soup = BeautifulSoup(post_res.text, 'html.parser')
            
        result_div = post_soup.find('div', id='searchResult')
        if not result_div:
            print("No searchResult div found")
            return None
            
        table = result_div.find('table', class_='Foresttable-srch')
        if not table:
            print("No Foresttable-srch table found")
            return None
            
        rows = table.find_all('tr', recursive=False)
        if len(rows) < 2:
            return None
            
        # Parse headers to map column index to (zone_name, shift)
        header_row = rows[0]
        header_cells = header_row.find_all('td', recursive=False)
        # Skip the first cell ('Date')
        col_mapping = [] # List of (zone_name, shift)
        for td in header_cells[1:]:
            # The structure is: a td containing a nested table with a colspan=2 header for zone, and 2 sub-headers for Morning/Evening
            nested_table = td.find('table')
            if not nested_table:
                continue
            zone_header = nested_table.find('td', colspan="2")
            if not zone_header:
                continue
            zone_name = zone_header.text.strip()
            
            # Subheaders
            subheads = nested_table.find_all('span', class_='sub-head')
            if len(subheads) == 2:
                col_mapping.append((zone_name, 'morning'))
                col_mapping.append((zone_name, 'evening'))
                
        # Now find the row matching the target date
        target_row = None
        for row in rows[1:]:
            cells = row.find_all('td', recursive=False)
            if not cells: continue
            row_date_b = cells[0].find('b')
            if not row_date_b: continue
            
            row_date = row_date_b.text.strip()
            # Try to match the date. "24 May 2026" vs "Sun, 24 May 2026"
            match_found = False
            for variant in date_variants:
                if row_date in variant or variant in row_date:
                    match_found = True
                    break
                    
            if match_found:
                target_row = row
                break
                
        if not target_row:
            print(f"Row for date {date_str} not found in table")
            return None
            
        # Parse the target row cells
        data_cells = target_row.find_all('td', recursive=False)[1:]
        
        results = []
        for i, cell in enumerate(data_cells):
            if i >= len(col_mapping): break
            zone_name, cell_shift = col_mapping[i]
            
            if shift.lower() != 'both' and cell_shift != shift.lower():
                continue # We only care about the requested shift
                
            avail_jeeps = 0
            is_closed = False
            
            if cell.find('img', alt=lambda x: x and 'Close' in x):
                is_closed = True
            elif 'Booked.png' in cell.get('style', ''):
                avail_jeeps = 0
            else:
                a_tag = cell.find('a')
                if a_tag and a_tag.text.strip().isdigit():
                    avail_jeeps = int(a_tag.text.strip())
                    
            # Simulate total jeeps based on typical capacities
            # Zone names in MPOnline might be slightly different than our IDs, but we can fuzzy match
            zone_lower = zone_name.lower()
            core_zones = ['tala', 'magdhi', 'magadhi', 'khitauli', 'kanha', 'mukki', 'kisli', 'sarhi', 'turia', 'touria', 'karmajhiri', 'jamtara', 'jhamtara', 'madla', 'hinouta', 'akola(core)', 'madhai', 'churna', 'bheemkund(churna)', 'pachmarhi', 'panaarpani(pachmarhi)', 'mallupura', 'dubri', 'bastua', 'delawadi', 'jhiri', 'nauradehi', 'veerangana', 'bina', 'hinoti', 'sakhya sagar', 'madhav sagar', 'safari zone']
            is_core = any(z in zone_lower for z in core_zones)
            if is_closed:
                results.append({
                    'zoneId': zone_lower,
                    'zoneName': zone_name,
                    'isCore': is_core,
                    'shift': cell_shift,
                    'totalJeeps': 0,
                    'bookedJeeps': 0,
                    'availableJeeps': 0,
                    'totalSeats': 0,
                    'bookedSeats': 0,
                    'availableSeats': 0,
                    'jeeps': [],
                    'status': 'closed'
                })
                continue
                
            assumed_total = 20 if is_core else 15
            if avail_jeeps > assumed_total:
                assumed_total = avail_jeeps + 2
                
            booked_jeeps = assumed_total - avail_jeeps
            
            # Construct the jeeps array for the frontend
            jeeps_list = []
            for j in range(assumed_total):
                is_booked = j < booked_jeeps
                seats = [{'id': s, 'booked': is_booked} for s in range(6)]
                jeeps_list.append({'id': f'J-{j+1}', 'seats': seats})
                
            total_seats = assumed_total * 6
            booked_seats = booked_jeeps * 6
            
            results.append({
                'zoneId': zone_lower,  # approximate
                'zoneName': zone_name,
                'isCore': is_core,
                'shift': cell_shift,
                'totalJeeps': assumed_total,
                'bookedJeeps': booked_jeeps,
                'availableJeeps': avail_jeeps,
                'totalSeats': total_seats,
                'bookedSeats': booked_seats,
                'availableSeats': total_seats - booked_seats,
                'totalEstimated': True,  # Total is assumed, not from source
                'jeeps': jeeps_list,
                'status': 'available' if avail_jeeps > 2 else 'limited' if avail_jeeps > 0 else 'full'
            })
            
        if results:
            print(f"Successfully scraped live data for {len(results)} zones")
            return results
        print(f"No results populated from data cells for {date_str} {shift}")
        return None
        
    except Exception as e:
        print(f"Error scraping MPOnline: {e}")
        return None

@app.route('/api/availability', methods=['GET'])
def availability():
    park_id = request.args.get('parkId')
    date_str = request.args.get('date')
    shift = request.args.get('shift', 'morning')
    ticket_type = request.args.get('ticketType', 'N')
    days_str = request.args.get('days')
    
    # 1. Strict Input Validation
    if not park_id or not str(park_id).isalnum():
        return jsonify({'error': 'Invalid or missing parkId'}), 400

    try:
        start_date = dt_mod.datetime.strptime(date_str, '%Y-%m-%d')
    except (ValueError, TypeError):
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
        
    if shift.lower() not in ['morning', 'evening', 'both']:
        return jsonify({'error': 'Invalid shift parameter'}), 400
        
    if ticket_type not in ['N', 'S']:
        return jsonify({'error': 'Invalid ticketType parameter'}), 400
        
    try:
        days = int(days_str) if days_str else 1
        if days < 1 or days > 14:
            days = 1
    except ValueError:
        days = 1
        
    # 2. Check Cache
    cache_key = f"{park_id}_{date_str}_{shift}_{ticket_type}_{days}"
    cached_response = data_cache.get(cache_key)
    if cached_response:
        print(f"Cache HIT for {cache_key}")
        cached_response['source'] = 'cache'
        return jsonify(cached_response)
        
    print(f"Cache MISS for {cache_key}. Fetching...")
    
    if days == 1:
        live_data = fetch_live_data(park_id, date_str, shift, ticket_type)
        if live_data is not None:
            resp = {'data': live_data, 'source': 'live'}
            data_cache.set(cache_key, resp)
            return jsonify(resp)
            
        return jsonify({'error': 'MPOnline system is down or scraping failed.'}), 503
    
    # Multi-day fetching using concurrent requests

    results_by_date = {}

    def fetch_day(i):
        current_date = start_date + dt_mod.timedelta(days=i)
        curr_date_str = current_date.strftime('%Y-%m-%d')
        live_data = fetch_live_data(park_id, curr_date_str, shift, ticket_type)
        if live_data is not None:
            return curr_date_str, live_data
        else:
            raise Exception(f"Failed to fetch data for {curr_date_str}")

    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        futures = [executor.submit(fetch_day, i) for i in range(days)]
        for future in concurrent.futures.as_completed(futures):
            try:
                curr_date_str, day_data = future.result()
                results_by_date[curr_date_str] = day_data
            except Exception as e:
                print(f"Error in multi-day fetch: {e}")
                # If even one day fails, we still return the partial success, or we could fail the whole request
                # Since the user wants to admit failure, let's just let it return the days that succeeded, 
                # but if NO days succeeded, it will be empty.
        
    if not results_by_date:
        return jsonify({'error': 'MPOnline system is down or scraping failed for all requested dates.'}), 503

    resp = {'data': results_by_date, 'source': 'live'}
    data_cache.set(cache_key, resp)
    return jsonify(resp)

if __name__ == '__main__':
    debug = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'
    app.run(host='0.0.0.0', port=5000, debug=debug)
