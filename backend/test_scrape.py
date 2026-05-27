import requests
from bs4 import BeautifulSoup
from datetime import datetime

url = "https://forest.mponline.gov.in/Search.aspx?park=1"
session = requests.Session()

res = session.get(url, timeout=10)
soup = BeautifulSoup(res.text, 'html.parser')

viewstate = soup.find('input', {'name': '__VIEWSTATE'})
viewstategen = soup.find('input', {'name': '__VIEWSTATEGENERATOR'})
eventval = soup.find('input', {'name': '__EVENTVALIDATION'})

# Let's search for tomorrow
date_str = 'Sun, 24 May 2026'

payload = {
    '__VIEWSTATE': viewstate.get('value', ''),
    '__VIEWSTATEGENERATOR': viewstategen.get('value', '') if viewstategen else '',
    '__EVENTVALIDATION': eventval.get('value', '') if eventval else '',
    'ctl00$ContentPlaceHolder1$Seat': 'N',
    'ctl00$ContentPlaceHolder1$txtdate': date_str,
    'ctl00$ContentPlaceHolder1$btnshow.x': '20',
    'ctl00$ContentPlaceHolder1$btnshow.y': '20'
}

post_res = session.post(url, data=payload, timeout=15)
post_soup = BeautifulSoup(post_res.text, 'html.parser')

result_div = post_soup.find('div', id='searchResult')
with open('backend/test_result.html', 'w', encoding='utf-8') as f:
    f.write(str(result_div))

print("Saved searchResult to test_result.html")
