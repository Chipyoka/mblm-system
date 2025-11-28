import {useState, useEffect} from 'react';
import useAuthStore from '../stores/useAuthStore';

import Topbar from '../components/Topbar';
import SidePanel from '../components/SidePanel';
import AdminSideMenu from '../components/AdminSideMenu';
import ShowDashboard from '../components/ShowDashboard';
import ShowTransfers from '../components/ShowTransfers';
import ShowBooks from '../components/ShowBooks';
import ShowUsers from '../components/ShowUsers';


import useAdminNav from "../stores/useAdminNavStore.js"

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const { activeItem, setActiveItem } = useAdminNav();
    const { isAuthenticated, user, logout } = useAuthStore();


    useEffect(() => {
        // Show loading whenever activeItem changes
        setLoading(true);
        
        // Simulate loading delay for new content
        const timer = setTimeout(() => {
            setLoading(false);
        }, 300); // Shorter delay for navigation (500ms)
        
        return () => clearTimeout(timer);
    }, [activeItem]); // Run whenever activeItem changes

    window.document.title = "Staff Dashboard - MBLM System";

    return(
        <>
            <div className="flex flex-col h-dvh max-h-dvh overflow-hidden">
                <Topbar user={user} logout={logout}/>
                <div className="w-full flex flex-1">
                    <SidePanel>
                        <AdminSideMenu activeItem={activeItem} setActiveItem={setActiveItem} />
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
                                        <ShowDashboard isAdmin={user?.is_admin} />
                                    )}
                                    {activeItem === "transfers" && (
                                        <ShowTransfers/>
                                    )}
                                    {activeItem === "borrows" && (
                                        <ShowBooks/>
                                    )}
                                    {activeItem === "users" && (
                                        <ShowUsers/>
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

export default Dashboard;