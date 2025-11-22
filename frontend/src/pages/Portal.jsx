import {useState, useEffect} from 'react';

import Topbar from '../components/Topbar'
import SidePanel from '../components/SidePanel'
import UserSideMenu from '../components/UserSideMenu'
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

                    <div className="flex-1 p-2 md:px-4 md:py-8 md:mx-8 overflow-auto">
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
                                        <div>
                                            <h2 className="text-2xl font-bold mb-4">User Home</h2>
                                            <p>Welcome to your dashboard!</p>
                                            {/* Add your home content here */}
                                        </div>
                                    )}
                                    {activeItem === "borrows" && (
                                        <div>
                                            <h2 className="text-2xl font-bold mb-4">User Borrows</h2>
                                            <p>Your borrowing history and current loans.</p>
                                            {/* Add your borrows content here */}
                                        </div>
                                    )}
                                    {activeItem === "profile" && (
                                        <div>
                                            <h2 className="text-2xl font-bold mb-4">User Profile</h2>
                                            <p>Manage your account settings and preferences.</p>
                                            {/* Add your profile content here */}
                                        </div>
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