import { useEffect, useState } from "react";
import RepoList from "./RepoList";

function App() {
  const [repos, setRepos] = useState([]);

  useEffect(() => {
    fetch("/api/repos")
      .then((res) => res.json())
      .then((data) => {
        console.log("Repos from backend:", data); // ✅ debug
        if (Array.isArray(data)) {
          setRepos(data);
        } else {
          setRepos([]); // fallback
        }
      })
      .catch((err) => {
        console.error("Error fetching repos:", err);
        setRepos([]);
      });
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">GitHub Actions UI</h1>
      <RepoList repos={repos} />
    </div>
  );
}

export default App;
