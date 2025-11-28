import { useState } from "react";
import { toast } from "react-toastify";
import useAuthStore from "../../stores/useAuthStore";

const AddBranch = () => {
    const [formData, setFormData] = useState({
        name: "",
        town_city: "",
        province: ""
    });
    const [loading, setLoading] = useState(false);
    const { token } = useAuthStore();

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
        if (!formData.name.trim() || !formData.town_city.trim() || !formData.province.trim()) {
            toast.error('Please fill in all fields');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/branches`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    town_city: formData.town_city.trim(),
                    province: formData.province.trim()
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Failed to create branch');
            }

            if (!result.success) {
                throw new Error(result.message || 'Failed to create branch');
            }

            toast.success('Branch created successfully!');
            
            // Reset form
            setFormData({
                name: "",
                town_city: "",
                province: ""
            });

        } catch (error) {
            console.error('Error creating branch:', error);
            toast.error(error.message || 'Failed to create branch');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="name">Branch Name *</label>
                    <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="text" 
                            name="name"
                            placeholder="Main branch"
                            className="outline-none w-full bg-transparent" 
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                </div>

                <div className="flex justify-between my-4 gap-4">
                    <div className="flex-1">
                        <label htmlFor="town_city">Town / City *</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                            <input 
                                type="text" 
                                name="town_city"
                                placeholder="Ndola"
                                className="outline-none w-full bg-transparent" 
                                value={formData.town_city}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                    </div>
                    <div className="flex-1">
                        <label htmlFor="province">Province *</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                            <input 
                                type="text" 
                                name="province"
                                placeholder="Copperbelt"
                                className="outline-none w-full bg-transparent" 
                                value={formData.province}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button 
                        type="submit"
                        disabled={loading}
                        className="rounded-sm cursor-pointer w-full md:w-fit px-6 bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-all duration-300 ease-in-out"
                    >
                        {loading ? 'Creating...' : 'Save Branch'}
                    </button>
                </div>
            </form>
        </>
    );
}

export default AddBranch;