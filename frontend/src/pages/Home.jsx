import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import useAuthStore from '../stores/useAuthStore'; // Adjust path as needed
import Hero from '../assets/images/hero.jpg';

const Home = () => {
    const navigate = useNavigate();
    const { login } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.email || !formData.password) {
            toast.error('Please fill in all fields');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Login failed');
            }

            if (!result.success) {
                throw new Error(result.message || 'Login failed');
            }

            // Check if user is staff
            if (result.data.user.role === 'staff') {
                toast.error('Staff members should use the staff login portal');
                return;
            }

            // Login successful - store in auth store
            login(result.data.user, result.data.token);
            
            toast.success('Login successful!');
            navigate('/portal');

        } catch (error) {
            console.error('Login error:', error);
            toast.error(error.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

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
                        <form onSubmit={handleSubmit}>
                            <div>
                                <label htmlFor="email">Email</label>
                                <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                                    <input 
                                        type="email" 
                                        name="email"
                                        placeholder="john@gmail.com"
                                        className="outline-none w-full bg-transparent" 
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password">Password</label>
                                <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                                    <input 
                                        type="password" 
                                        name="password"
                                        placeholder="********"
                                        className="outline-none w-full bg-transparent" 
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading}
                                className="rounded-sm cursor-pointer w-full bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-all duration-300 ease-in-out"
                            >
                                {loading ? 'Logging in...' : 'Login'}
                            </button>
                        </form>
                    </div>
                    
                    <div className="rounded-sm mt-4 w-sm max-w-sm bg-gray-50 border border-gray-200 py-4 px-6">
                         <button 
                            onClick={() => navigate('/staff/login')}
                            type="button"
                            className="rounded-sm cursor-pointer w-full border-2 border-blue-400 text-blue-400 py-2 mt-4 hover:border-blue-500 transition-all duration-300 ease-in-out"
                        >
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