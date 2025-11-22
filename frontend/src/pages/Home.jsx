import {useNavigate} from 'react-router';
import Hero from '../assets/images/hero.jpg';
import Logo from '../assets/images/mblms-logo.png';

const Home = () => {
    const navigate = useNavigate();

    return (
        <>
            <div className="text-gray-500 max-h-dvh h-dvh overflow-hidden flex items-center justify-center">
                <aside className="w-2/4 h-full hidden md:block">
                    <img src={Hero} alt="library" className="object-cover w-full h-full"/>
                </aside>
                <aside className="w-full md:w-1/2 h-full flex flex-col items-center justify-start py-10 px-6">
                {/* <div><img src={Logo} alt="MBLM System Logo" className="w-32 h-auto" /></div> */}
                <p className="text-sm font-medium uppercase">multi-branch library system</p>
                    <h1 className="text-4xl text-center font-bold text-blue-400">
                        Discover books
                    </h1>

                    <div className="rounded-sm mt-10 mx-2 w-sm max-w-sm bg-gray-50 border border-gray-200 py-4 px-6">
                        <h4 className="text-lg text-gray-600 font-bold mb-4">Student Login</h4>
                        <form >
                            <div>
                                <label htmlFor="email">Email</label>
                                <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                                <input 
                                    type="email" 
                                    placeholder="john@gmail.com"
                                    className="outline-none w-full bg-transparent" 
                                />
                                </div>
                            </div>

                            <div>

                                <label htmlFor="password">Password</label>
                                <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                                <input 
                                    type="password" 
                                    placeholder="********"
                                    className="outline-none w-full bg-transparent" 
                                />
                                </div>
                            </div>


                            <button 
                                onClick={() => navigate('/portal')}
                                type="button" 
                                className="rounded-sm cursor-pointer w-full bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 transition-all duration-300 ease-in-out"
                            >
                                Login
                            </button>


                            
                        </form>
                    </div>
                    
                    <div className="rounded-sm mt-4 w-sm max-w-sm bg-gray-50 border border-gray-200 py-4 px-6">
                         <button 
                            onClick={() => navigate('/staff/login')}
                            type="button"
                            className="rounded-sm cursor-pointer w-full border-2 border-blue-400 text-blue-400 py-2  mt-4 hover:border-blue-500 transition-all duration-300 ease-in-out">
                                Staff Login
                        </button>
                    </div>
                    <div>
                        <p className="mt-4">New here? <a href="/register" className="text-blue-400 hover:underline">Create an Account</a></p>
                    </div>
                 
                </aside>
            </div>
        </>
    );
}

export default Home;