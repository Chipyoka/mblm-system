import {Home, User, Book} from "lucide-react";

const UserSideMenu = ({ activeItem, setActiveItem }) => {

    return (
        <div>
            <h3 className="font-bold text-left mb-4 text-gray-600">
                Menu
            </h3>
            <ul>
                <li  
                    onClick={() => setActiveItem("home")} 
                     className={`mb-2 text-gray-500 bg-gray-50 hover:bg-gray-200 rounded-sm px-2 py-2 hover:text-gray-700 flex items-center gap-2 cursor-pointer${activeItem === "home" ? " bg-gray-200 text-gray-700" : ""}`}>
                    <Home className="w-5 h-5"/><a href="#">Home</a>
                </li>
                <li  
                    onClick={() => setActiveItem("borrows")} 
                    className={`mb-2 text-gray-500 bg-gray-50 hover:bg-gray-200 rounded-sm px-2 py-2 hover:text-gray-700 flex items-center gap-2 cursor-pointer${activeItem === "borrows" ? " bg-gray-200 text-gray-700" : ""}`}>
                    <Book className="w-5 h-5"/><a href="#">Borrows</a>
                </li>
                <li  
                    onClick={() => setActiveItem("profile")} 
                    className={`mb-2 text-gray-500 bg-gray-50 hover:bg-gray-200 rounded-sm px-2 py-2 hover:text-gray-700 flex items-center gap-2 cursor-pointer${activeItem === "profile" ? " bg-gray-200 text-gray-700" : ""}`}>
                    <User className="w-5 h-5"/><a href="#">Profile</a></li>
            </ul>
        </div>
    )
}
export default UserSideMenu;