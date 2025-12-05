'use client';

import { useState } from 'react';

export default function TestSearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!query) {
      setError('Please enter a search term.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResults(null);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setResults(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>Elasticsearch Test Page</h1>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for articles..."
          style={{ padding: '0.5rem', fontSize: '1rem', width: '300px' }}
        />
        <button onClick={handleSearch} disabled={isLoading} style={{ padding: '0.5rem 1rem', fontSize: '1rem' }}>
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {results && (
        <div style={{ marginTop: '2rem' }}>
          <h2>Results</h2>
          <pre
            style={{
              background: '#f4f4f4',
              padding: '1rem',
              borderRadius: '8px',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
            }}
          >
            <code>{JSON.stringify(results, null, 2)}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
