import { useState } from "react";
import { toast } from "react-toastify";
import useAuthStore from "../../stores/useAuthStore";

const AddBook = () => {
    const [formData, setFormData] = useState({
        title: "",
        author: "",
        publication_year: "",
        edition: "",
        stock: ""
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
        if (!formData.title.trim() || !formData.author.trim() || !formData.publication_year || !formData.stock) {
            toast.error('Please fill in all required fields');
            return;
        }

        if (formData.publication_year && (formData.publication_year < 1000 || formData.publication_year > new Date().getFullYear())) {
            toast.error('Please enter a valid publication year');
            return;
        }

        if (formData.stock && (formData.stock < 1 || formData.stock > 1000)) {
            toast.error('Stock must be between 1 and 1000');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/books`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: formData.title.trim(),
                    author: formData.author.trim(),
                    publication_year: parseInt(formData.publication_year),
                    edition: formData.edition.trim() || undefined,
                    stock: parseInt(formData.stock)
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || 'Failed to add book');
            }

            if (!result.success) {
                throw new Error(result.message || 'Failed to add book');
            }

            toast.success('Book added successfully!');
            
            // Reset form
            setFormData({
                title: "",
                author: "",
                publication_year: "",
                edition: "",
                stock: ""
            });

        } catch (error) {
            console.error('Error adding book:', error);
            toast.error(error.message || 'Failed to add book');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="title">Title *</label>
                    <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="text" 
                            name="title"
                            placeholder="Introduction to Computers"
                            className="outline-none w-full bg-transparent" 
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="author">Author *</label>
                    <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="text" 
                            name="author"
                            placeholder="Jim Carey, Ben Flex"
                            className="outline-none w-full bg-transparent" 
                            value={formData.author}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                </div>

                <div className="flex justify-between my-4 gap-4">
                    <div className="flex-1">
                        <label htmlFor="publication_year">Year *</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                            <input 
                                type="number" 
                                name="publication_year"
                                placeholder="2011"
                                className="outline-none w-full bg-transparent" 
                                value={formData.publication_year}
                                onChange={handleInputChange}
                                min="1000"
                                max={new Date().getFullYear()}
                                required
                            />
                        </div>
                    </div>
                    <div className="flex-1">
                        <label htmlFor="edition">Edition (Optional)</label>
                        <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                            <input 
                                type="text" 
                                name="edition"
                                placeholder="Second edition"
                                className="outline-none w-full bg-transparent" 
                                value={formData.edition}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label htmlFor="stock">In Stock *</label>
                    <div className="rounded-sm flex flex-col border my-2 bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                        <input 
                            type="number" 
                            name="stock"
                            placeholder="20"
                            className="outline-none w-full bg-transparent" 
                            value={formData.stock}
                            onChange={handleInputChange}
                            min="1"
                            max="1000"
                            required
                        />
                    </div>
                </div>

                <div className="flex justify-end">
                    <button 
                        type="submit"
                        disabled={loading}
                        className="rounded-sm cursor-pointer w-full md:w-fit px-6 bg-blue-400 text-white py-2 mt-4 hover:bg-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-all duration-300 ease-in-out"
                    >
                        {loading ? 'Adding...' : 'Save Book'}
                    </button>
                </div>
            </form>
        </>
    );
}

export default AddBook;