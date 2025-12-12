import React from 'react';
import { FloatPanelView } from '../ui/FloatPanelView/FloatPanelView.jsx';
import { Pages, Dots } from '../ui/PageView/PageView.jsx';
import { ContentView } from '../ui/ContentView/ContentView.jsx';
import { Layout } from '../ui/layout/layout.jsx';
import { ConnectableInput } from '../ui/InputConnected/InputConnected.jsx';
import { SuggestionsContainer } from '../ui/InputConnected/SuggestionsContainer.jsx';
import { Button } from '../ui/button/button.jsx';
import { SelectIcon } from '../ui/icons/icons.jsx';
import { AdminKeyboard } from './AdminKeyboard/AdminKeyboard.jsx';

const AdminFloatPanel = ({ pagedView, students, searchQuery, setSearchQuery, selectedStudent, toggleAdmin, updateStudentGroup, deleteStudent }) => {
  return (
    <FloatPanelView gap="30px" className="text__nowrap hide-on-desktop floatKeyboard AdminPanelNavNew__float">
      <Pages pagedView={pagedView}>
        <ContentView orientation="vertical" gap="20px">
          <Layout orientation="vertical" className="no-content-view" gap="15px">
            <Layout orientation="horizontal" gap="15px" space_between={true}>
              <ConnectableInput
                id="student"
                placeholder="Поиск студента"
                variant="display"
                suggestions={students.map(s => s.name)}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <Button variant="border" icon={<SelectIcon />} borderRadius="capsule" isFloating gap="0px" />
            </Layout>
            <SuggestionsContainer activeId="student" scroll="true" />
          </Layout>
          <AdminKeyboard selectedStudent={selectedStudent} toggleAdmin={toggleAdmin} updateStudentGroup={updateStudentGroup} deleteStudent={deleteStudent} />
        </ContentView>
      </Pages>
      <Dots pagedView={pagedView} />
    </FloatPanelView>
  );
};

export default AdminFloatPanel;
