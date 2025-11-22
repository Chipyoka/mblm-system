import Topbar from '../components/Topbar'

const Portal = () => {

    return(
        <>
            <Topbar user={{role: "staff", email: "admin@example.com", isAdmin: true}}/>
            <div className="w-full">
                <h1>Portal</h1>
            </div>
        </>
    )
}

export default Portal;