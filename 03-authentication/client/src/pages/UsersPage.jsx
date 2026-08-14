import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";

const USERS_PER_PAGE = 10;

export function UsersPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      setLoading(true);
      setError("");

      try {
        // The backend applies pagination with ?page= and ?limit=.
        // apiClient automatically sends the access token and refreshes it on 401.
        const response = await apiClient.get("/users", {
          params: { page, limit: USERS_PER_PAGE },
        });
        setUsers(response.data.users);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Could not load users.");
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, [page]);

  // The API currently does not return a total count. A short page therefore
  // tells us there is no next page; a full page may have another page.
  const hasNextPage = users.length === USERS_PER_PAGE;

  if (user.role !== "admin") {
    return (
      <section>
        <h1>Users</h1>
        <p>Only admins can view the users endpoint.</p>
        <Link to="/profile">Back to profile</Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Users</h1>
      <p>Server-side pagination: page {page}, {USERS_PER_PAGE} users per request.</p>

      {loading && <p>Loading users…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <>
          {users.length === 0 ? (
            <p>No users on this page.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Email</th><th>Role</th><th>Created</th></tr>
              </thead>
              <tbody>
                {users.map((listedUser) => (
                  <tr key={listedUser._id}>
                    <td>{listedUser.email}</td>
                    <td>{listedUser.role}</td>
                    <td>{new Date(listedUser.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="pagination" aria-label="Users pagination">
            <button disabled={page === 1} onClick={() => setPage((current) => current - 1)} type="button">
              Previous
            </button>
            <span>Page {page}</span>
            <button disabled={!hasNextPage} onClick={() => setPage((current) => current + 1)} type="button">
              Next
            </button>
          </div>
        </>
      )}

      <p><Link to="/profile">Back to profile</Link></p>
    </section>
  );
}
