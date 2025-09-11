import { useState } from "react";

export default function RepoList({ repos }) {
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [branches, setBranches] = useState([]);
  const [workflows, setWorkflows] = useState([]);

  const handleSelectRepo = async (repo) => {
    setSelectedRepo(repo);

    const [owner, repoName] = repo.full_name.split("/");

    try {
      // Fetch branches
      const branchRes = await fetch(`/api/repos/${owner}/${repoName}/branches`);
      const branchData = await branchRes.json();
      setBranches(Array.isArray(branchData) ? branchData : []); // ✅ safeguard

      // Fetch workflows
      const wfRes = await fetch(`/api/repos/${owner}/${repoName}/workflows`);
      const wfData = await wfRes.json();
      setWorkflows(Array.isArray(wfData.workflows) ? wfData.workflows : []); // ✅ safeguard
    } catch (err) {
      console.error("Error fetching repo details:", err);
      setBranches([]);
      setWorkflows([]);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-2">Your GitHub Repositories</h2>
      <ul className="list-disc pl-5">
        {Array.isArray(repos) &&
          repos.map((repo) => (
            <li key={repo.id}>
              <button
                onClick={() => handleSelectRepo(repo)}
                className="text-blue-600 hover:underline"
              >
                {repo.full_name}
              </button>
            </li>
          ))}
      </ul>

      {selectedRepo && (
        <div className="mt-4">
          <h3 className="text-lg font-bold">Selected Repo: {selectedRepo.full_name}</h3>

          <div className="mt-2">
            <h4 className="font-semibold">Branches:</h4>
            <ul className="list-disc pl-5">
              {branches.length > 0 ? (
                branches.map((b) => <li key={b.name}>{b.name}</li>)
              ) : (
                <li>No branches found</li>
              )}
            </ul>
          </div>

          <div className="mt-2">
            <h4 className="font-semibold">Workflows:</h4>
            <ul className="list-disc pl-5">
              {workflows.length > 0 ? (
                workflows.map((wf) => (
                  <li key={wf.id}>
                    {wf.name} <span className="text-gray-500">({wf.path})</span>
                  </li>
                ))
              ) : (
                <li>No workflows found</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
