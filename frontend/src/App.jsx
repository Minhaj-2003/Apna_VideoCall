
// import './App.css';
// import {Route, BrowserRouter as Router, Routes} from 'react-router-dom';
// import LandingPage from './pages/landing';
// import Authentication from './pages/authentication';

// export default function App() {
//     return(
//         <div className='App'>
             

//             <Router>

//                 <AuthProvider>
//                     <Routes>
                    
//                         <Route path='/' element={<LandingPage />} />

//                         <Route path='/auth' element={<Authentication />} />

//                     </Routes>
//                 </AuthProvider>
            
//             </Router>
        
//         </div>
//     );
// }



// import './App.css';
// import { Route, Routes } from 'react-router-dom';

// import LandingPage from './pages/landing';
// import Authentication from './pages/authentication';
// import VideoMeetComponent from './pages/VideoMeet';

// export default function App() {
//     return (
//         <div className='App'>
//             <Routes>
//                 <Route path='/' element={<LandingPage />} />
//                 <Route path='/auth' element={<Authentication />} />
//                 <Route paath='/:url' element={<VideoMeetComponent />} />
//             </Routes>
//         </div>
//     );
// }






import './App.css';
import { Route, Routes } from 'react-router-dom';

import LandingPage from './pages/landing';
import Authentication from './pages/authentication';
import VideoMeetComponent from './pages/VideoMeet';
import HomeComponent from './pages/home';
import History from './pages/history';

export default function App() {
    return (
        <div className='App'>
            <Routes>
                <Route path='/' element={<LandingPage />} />
                <Route path='/auth' element={<Authentication />} />
                <Route path='/home' element={<HomeComponent />} />
                <Route path='/history' element={<History />} />
                <Route path='/:url' element={<VideoMeetComponent />} />
            </Routes>
        </div>
    );
}

