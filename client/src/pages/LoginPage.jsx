import { ContentView } from "../components/ui/ContentView/ContentView"
import ModalRegistration from "../components/Modals/ModalRegistration/ModalRegistrationIntoApp";

const LoginPage = () => {

    return (
        <ContentView>
            <ModalRegistration open={true}>

            </ModalRegistration>
        </ContentView>
    )
}

export default LoginPage;