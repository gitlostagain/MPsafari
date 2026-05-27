from dulwich.repo import Repo

repo = Repo('.')
head = repo.head()
tree_sha = repo[head].tree

try:
    for entry in repo.object_store.iter_tree_contents(tree_sha):
        print(entry)
except Exception as e:
    print(f"Error: {e}")
