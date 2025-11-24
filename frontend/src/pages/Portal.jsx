import {useState, useEffect} from 'react';

import Topbar from '../components/Topbar';
import SidePanel from '../components/SidePanel';
import UserSideMenu from '../components/UserSideMenu';
import ShowHome from '../components/ShowHome';
import ShowBorrows from '../components/ShowBorrows';
import ShowProfile from '../components/ShowProfile';


import useNav from "../stores/useNavStore.js"

const Portal = () => {
    const [loading, setLoading] = useState(true);
    const { activeItem, setActiveItem } = useNav();

    useEffect(() => {
        // Show loading whenever activeItem changes
        setLoading(true);
        
        // Simulate loading delay for new content
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1000); // Shorter delay for navigation (500ms)
        
        return () => clearTimeout(timer);
    }, [activeItem]); // Run whenever activeItem changes

    return(
        <>
            <div className="flex flex-col h-dvh max-h-dvh overflow-hidden">
                <Topbar user={{role: "user", email: "user@example.com", isAdmin: false}}/>
                <div className="w-full flex flex-1">
                    <SidePanel>
                        <UserSideMenu activeItem={activeItem} setActiveItem={setActiveItem} />
                    </SidePanel>

                    <div className="flex-1 p-2 md:px-4 md:py-8 md:mx-8 overflow-auto h-[calc(100vh-64px)]">
                        {
                            loading ? (
                                <div className="flex justify-center items-center h-full">
                                    <div className="text-center">
                                        <p className="text-sm text-gray-500">Loading...</p>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {activeItem === "home" && (
                                        <ShowHome/>
                                    )}
                                    {activeItem === "borrows" && (
                                        <ShowBorrows/>
                                    )}
                                    {activeItem === "profile" && (
                                        <ShowProfile/>
                                    )}
                                </>
                            )
                        }
                    </div>
                </div>
            </div>
        </>
    )
}

export default Portal;