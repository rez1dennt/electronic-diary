import React from 'react';
import { Layout } from '../ui/layout/layout.jsx';
import { Button } from '../ui/button/button.jsx';
import { ConnectableInput } from '../ui/InputConnected/InputConnected.jsx';
import { SuggestionsContainer } from '../ui/InputConnected/SuggestionsContainer.jsx';

const AdminControls = ({ isAddingStudent, startAddingStudent, searchQuery, setSearchQuery, students }) => {
  return (
    <Layout orientation="vertical" className="no-content-view">
      <Layout className="hide-on-mobile text__nowrap" space_between={true} marginBottom="30px" align="end">
        <Layout gap="10px">
          <Button noContentView variant="border" borderRadius="capsule" onClick={startAddingStudent} disabled={isAddingStudent}>
            Добавить студента
          </Button>
          <Button noContentView variant="border" borderRadius="capsule">Файл имен</Button>
          <Button noContentView variant="border" borderRadius="capsule">Подгруппы</Button>
        </Layout>
        <Button noContentView variant="border" borderRadius="capsule">Приглашения</Button>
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
        <SuggestionsContainer activeId="student" scroll="true" />
      </Layout>
    </Layout>
  );
};

export default AdminControls;
