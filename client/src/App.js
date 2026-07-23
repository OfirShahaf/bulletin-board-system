import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import ManageBoard from './pages/ManageBoard/ManageBoard';
import AddPost from './pages/AddPost/AddPost';
import EditPost from './pages/EditPost/EditPost';
import ArchiveBoard from './pages/ArchiveBoard/ArchiveBoard';
import RestorePost from './pages/RestorePost/RestorePost';
import PreviewScreen from './pages/PreviewScreen/PreviewScreen';
import Display from './pages/Display/Display';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/manage" />} />
        <Route path="/manage" element={<ManageBoard />} />
        <Route path="/add" element={<AddPost />} />
        <Route path="/edit/:title" element={<EditPost />} />
        <Route path="/archive" element={<ArchiveBoard />} />
        <Route path="/restore/:title" element={<RestorePost />} />
        <Route path="/manage" element={<ManageBoard />} />
        <Route path="/preview" element={<PreviewScreen />} />
        <Route path="/Display" element={<Display />} />
      </Routes>
    </Router>
  );
}

export default App;





