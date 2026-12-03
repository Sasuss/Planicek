import Home from "./pages/Home.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import GroupPage from "./pages/Group.tsx";
import Settings from "./pages/Settings.tsx";

import './App.css'
import {BrowserRouter, Routes, Route} from 'react-router-dom'


function App() {


    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Home/>} path="/"/>
                <Route element={<Dashboard/>} path="/dashboard"/>
                <Route element={<GroupPage/>} path="/group/:id"/>
                <Route element={<Settings/>} path="/settings"/>

            </Routes>
        </BrowserRouter>

    )
}

export default App
