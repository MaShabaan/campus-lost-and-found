
import { Routes, Route, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import Home from './components/Home';
import Register from './components/auth/Register';
import Login from './components/auth/Login';
import Profile from './components/auth/Profile';
import Reviews from './components/Reviews/Reviews';
import Search from './components/Search/Search';
import CreateItem from './components/Items/CreateItem';
import ItemsList from './components/Items/ItemsList';
import ReportItem from './components/ReportItem/ReportItem';
import ItemDetails from './components/ReportItem/ItemDetails';

function App() {
  const isAuthenticated = Boolean(localStorage.getItem('token'));

  return (
    <>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated
              ? <Navigate to="/home" replace />
              : <Login />
          }
        />

        <Route
          path="/login"
          element={
            isAuthenticated
              ? <Navigate to="/home" replace />
              : <Login />
          }
        />

        <Route
          path="/register"
          element={
            isAuthenticated
              ? <Navigate to="/home" replace />
              : <Register />
          }
        />

        <Route
          path="/home"
          element={isAuthenticated ? <Home /> : <Navigate to="/" replace />}
        />

        <Route
          path="/profile"
          element={isAuthenticated ? <Profile /> : <Navigate to="/" replace />}
        />

        <Route
          path="/reviews"
          element={isAuthenticated ? <Reviews /> : <Navigate to="/" replace />}
        />

        <Route
          path="/items"
          element={isAuthenticated ? <ItemsList /> : <Navigate to="/" replace />}
        />

        <Route
          path="/items/:id"
          element={isAuthenticated ? <ItemDetails /> : <Navigate to="/" replace />}
        />

        <Route
          path="/search"
          element={isAuthenticated ? <Search /> : <Navigate to="/" replace />}
        />

        <Route
          path="/create-item"
          element={isAuthenticated ? <CreateItem /> : <Navigate to="/" replace />}
        />

        <Route
          path="/report"
          element={isAuthenticated ? <ReportItem /> : <Navigate to="/" replace />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
