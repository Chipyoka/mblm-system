const NotFound = () => {
    return (
        <>
           <div className="text-lg h-[80vh] w-full text-center flex flex-col justify-center items-center mt-20">
            <p> 404 - Page Not Found <br />
            <span className="text-blue-400 hover:underline"><a href="/">Go to home</a></span></p>
           </div>
        </>
    );
}

export default NotFound;