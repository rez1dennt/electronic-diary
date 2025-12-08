import React from 'react';
import {FileIcon, PlusIcon, UserIcon} from "../ui/icons/icons.jsx";
import {Layout} from '../ui/layout/layout.jsx';
import {Button} from '../ui/button/button.jsx';
import {ConnectableInput} from '../ui/InputConnected/InputConnected.jsx';
import {SuggestionsContainer} from '../ui/InputConnected/SuggestionsContainer.jsx';








const AdminControls = ({isAddingStudent, startAddingStudent, searchQuery, setSearchQuery, students, openModal}) => {
	

	return (
		
		<Layout orientation="vertical" className="no-content-view">
			
			<Layout className="hide-on-mobile  text__nowrap" space_between={true} marginBottom="30px" align="end">
				<Layout gap="10px">
					<Button noContentView="true" variant="border" borderRadius="capsule"
					        onClick={startAddingStudent}
					        disabled={isAddingStudent}>
						Добавить студента
					</Button>
					<Button  onClick={ () => openModal("fileName")}   noContentView="true" variant="border" borderRadius="capsule">
						Файл имен
					</Button>
					<Button noContentView="true" variant="border" borderRadius="capsule">
						Подгруппы
					</Button>
					
				</Layout>
				<Button onClick={ () => openModal("inviteModalFirst")}  noContentView="true" variant="border" borderRadius="capsule">
				Приглашения
			</Button>
			</Layout>
			<Layout style  = {{alignItems : "center"}} className="hide-on-desktop " space_between={true} marginBottom="30px">
				<Layout gap="10px">
					<Button icon={<PlusIcon/>} variant="border" isFloating="true" gap="0px"
					        onClick={startAddingStudent}
					        disabled={isAddingStudent}>
					
					</Button>
					
					<Button onClick={ () => openModal("fileName")} icon={<FileIcon/>} variant="border" isFloating="true" gap="0px">
					
					</Button>
					
					<Button icon={<UserIcon/>} variant="border" isFloating="true" gap="0px">
					
					</Button>
				</Layout>
				<Button onClick={ () => openModal("inviteModalFirst")}   noContentView="true" variant="border" borderRadius="capsule">
					Приглашения
				</Button>
			</Layout>
			
			
			<Layout orientation="vertical" gap="15px" className="hide-on-mobile no-content-view" marginBottom="20px">
				<ConnectableInput
					id="student"
					placeholder="Поиск студента"
					variant="display"
					value={searchQuery}
					onChange={e => setSearchQuery(e.target.value)}
					suggestions={students.map(s => s.name)}
				/>
				<SuggestionsContainer activeId="student" scroll="true"/>
			</Layout>
		</Layout>
	);
	
	
};

export default AdminControls;
