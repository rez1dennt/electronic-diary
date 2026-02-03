import React from 'react';
import { Button } from '../../ui/button/button';
import { Text } from '../../ui/text/text';

export const TabBar = ({ 
  title = '', 
  showBack = false, 
  showNext = false, 
  onBack, 
  onNext, 
  customButtons, 
  onClose 
}) => {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
      <div>
        {showBack && onBack && <Button onClick={onBack}>← Назад</Button>}
      </div>
      <div><Text size="header-card" weight="semibold">{title}</Text></div>
      <div>
        {customButtons || (
          showNext && onNext ? (
            <Button onClick={onNext}>Далее →</Button>
          ) : (
            <Button onClick={onClose}>✕</Button>
          )
        )}
      </div>
    </div>
  );
};