import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import Hero from '../assets/images/hero.jpg';
import Logo from '../assets/images/mblms-logo.png';
import { ArrowLeft } from 'lucide-react';

const Register = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [branches, setBranches] = useState([]);
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        password: '',
        branch_id: ''
    });

    window.document.title = "Create an Account | MBLMS"

    // Fetch branches on component mount
    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/branches`);
                const result = await response.json();

                if (response.ok && result.success) {
                    setBranches(result.data || []);
                } else {
                    throw new Error(result.message || 'Failed to fetch branches');
                }
            } catch (error) {
                console.error('Error fetching branches:', error);
                toast.error('Failed to load branches. Please try again.');
            }
        };

        fetchBranches();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.full_name || !formData.email || !formData.password || !formData.branch_id) {
            toast.error('Please fill in all fields');
            return;
        }

        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters long');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    full_name: formData.full_name,
                    email: formData.email,
                    password: formData.password,
                    branch_id: parseInt(formData.branch_id)
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Registration failed');
            }

            if (!result.success) {
                throw new Error(result.message || 'Registration failed');
            }

            toast.success('Registration successful! Please login to continue.');
            navigate('/');

        } catch (error) {
            console.error('Registration error:', error);
            toast.error(error.message || 'Registration failed. Please try again.');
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
                        Create an Account
                    </h1>

                    <div className="rounded-sm mt-10 mx-2 w-sm max-w-sm bg-gray-50 border border-gray-200 py-4 px-6">
                        <form onSubmit={handleSubmit}>
                            <div>
                                <label htmlFor="full_name">Full Name</label>
                                <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                                    <input 
                                        type="text" 
                                        name="full_name"
                                        placeholder="John Banda"
                                        className="outline-none w-full bg-transparent" 
                                        value={formData.full_name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>
                            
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
                                        minLength={6}
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label htmlFor="branch_id">Branch</label>
                                <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                                    <select 
                                        name="branch_id" 
                                        value={formData.branch_id}
                                        onChange={handleInputChange}
                                        className="outline-none w-full bg-transparent"
                                        required
                                    >
                                        <option value="">Select Branch</option>
                                        {branches.map(branch => (
                                            <option key={branch.id} value={branch.id}>
                                                {branch.name} - {branch.town_city}, {branch.province}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading}
                                className="cursor-pointer rounded-sm w-full bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-all duration-300 ease-in-out"
                            >
                                {loading ? 'Registering...' : 'Register'}
                            </button>
                        </form>
                    </div>
                    
                    <div>
                        <p className="mt-4">
                            <a href="/" className="text-blue-400 hover:underline flex items-center">
                                <ArrowLeft className="w-5 h-5 mr-2" />
                                Back Home
                            </a>
                        </p>
                    </div>
                </aside>
            </div>
        </>
    );
}

export default Register;