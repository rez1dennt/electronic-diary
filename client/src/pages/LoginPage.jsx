import NicknameAuthorizationClaude from "../components/Modals/ModalAuthorizationClaude/NicknameAuthorizationClaude.jsx";
import NicknameRegistrationClaude from "../components/Modals/ModalAuthorizationClaude/NicknameRegistrationClaude.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView"
import ModalRegistration from "../components/Modals/ModalRegistration/ModalRegistrationIntoApp";

const LoginPage = () => {

    return (
        <ContentView>
            <NicknameAuthorizationClaude open={true}>

            </NicknameAuthorizationClaude>
        </ContentView>
    )
}

export default LoginPage;