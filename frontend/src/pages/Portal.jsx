import Topbar from '../components/Topbar'
import SidePanel from '../components/SidePanel'
import UserSideMenu from '../components/UserSideMenu'

const Portal = () => {

    return(
        <>
            <div className=" flex flex-col h-dvh max-h-dvh overflow-hidden ">
                <Topbar user={{role: "user", email: "user@example.com", isAdmin: false}}/>
                <div className="w-full flex ">
                    <SidePanel children={<UserSideMenu />} />

                    <div className="w-full p-2 md:px-4 md:py-8 md:mx-8">
                        Portal Content Area
                    </div>
                </div>
            </div>
        </>
    )
}

export default Portal;