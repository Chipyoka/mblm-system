import {useNavigate} from 'react-router';
import { toast } from 'react-toastify';

const Topbar = ({user, logout}) => {
    const navigate = useNavigate();

    const handleLogout = () => {

        // toast.info("logout clicked");
        
        try {
            logout();
            navigate('/');

            toast.success("Logged out !");
            
        } catch (error) {
            toast.success("Failed to Log out !");
            console.error("Error logging out: ", error);
            
        }
    }
 
    return(
        <>
            {user.role === 'staff' ? (
               <div className="w-full max-w-dvw overflow-hidden bg-gray-800 px-4 md:px-6 py-4 flex justify-between items-center">
                    <div className="flex space-x-4 items-center">
                        <h1 className="text-white font-bold text-xl md:text-2xl pr-4 mr-4 border-r border-white">MBLMS</h1>
                        <h1 className="text-white text-xl md:text-lg pr-4 mr-4 border-r border-white capitalize">{user?.branch?.name ?? "Branch Name"}</h1>
                        <h1 className="text-white text-xl md:text-lg">{user?.is_admin ? 'Admin' : 'Staff'} <span className="hidden md:inline-block">Dashboard</span></h1>
                    </div>
                    <div className="flex space-x-2 md:space-x-4 items-center">
                        <h1 className="hidden md:inline-block text-white text-lg">{user?.email ?? 'Email not found'}</h1>
                        <div>
                            <button 
                            onClick={()=>handleLogout()}
                            className="cursor-pointer text-red-400 bg-white py-2 px-4 font-semibold rounded-sm">Logout</button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="w-full max-w-dvw overflow-hidden bg-blue-400 px-4 md:px-6 py-4 flex justify-between items-center">
                    <div className="flex space-x-4 items-center">
                        <h1 className="text-white font-bold text-xl md:text-2xl pr-4 mr-4 border-r border-white">MBLMS</h1>
                        <h1 className="text-white text-xl md:text-lg pr-4 mr-4 border-r border-white capitalize">{user?.branch?.name ?? "Branch Name"}</h1>

                        <h1 className="text-white text-xl md:text-lg">Library</h1>
                    </div>
                    <div className="flex space-x-2 md:space-x-4 items-center">
                        <h1 className="hidden md:inline-block text-white text-lg">{user?.email ?? 'Email not found'}</h1>
                        <div>
                            <button 
                            onClick={()=>handleLogout()}
                            className="cursor-pointer text-red-400 bg-white py-2 px-4 font-semibold rounded-sm">Logout</button>
                        </div>
                    </div>
                </div>
            )
            }
        </>
    )
}

export default Topbar;