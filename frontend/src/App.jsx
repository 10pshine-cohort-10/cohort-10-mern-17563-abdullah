import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          {/* Future routes will be added in upcoming PRs */}
          {/* <Route path="/login" element={<Login />} /> */}
          {/* <Route path="/register" element={<Register />} /> */}
          {/* <Route path="/dashboard" element={<Dashboard />} /> */}
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function Home() {
  return (
    <div style={{ textAlign: 'center', marginTop: '4rem' }}>
      <h1>📝 Notes App</h1>
      <p>Full-stack Notes Application — 10Pearls SHINE Cohort 10</p>
      <p style={{ color: '#888', marginTop: '1rem' }}>
        Authentication & Notes UI coming in next PRs...
      </p>
    </div>
  );
}

export default App;
