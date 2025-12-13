import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";

const maskEmail = (email) => {
	if (!email || !email.includes("@")) return email;
	
	const [local, domain] = email.split("@");
	if (local.length <= 2)
		return local[0] + "∙" + "@" + domain;
	
	const first = local[0];
	const last = local[local.length - 1];
	const masked = first + "∙".repeat(local.length - 2) + last;
	
	return masked + "@" + domain;
};

const RegisterCheckEmail = ({ email }) => {
	const masked = maskEmail(email);
	
	return (
		<Layout orientation="vertical" gap="15px">
			
			<Text variant="display" >
				Проверьте почту <br/> 	{masked}
			</Text>
			
			<Text variant="title" color="var(--color-gray)">
				Мы отправили ссылку для подтверждения регистрации
			</Text>
			
			<Text variant="title"  >
				Может быть в папке Спам
			</Text>
		
		</Layout>
	);
};

export default RegisterCheckEmail;
