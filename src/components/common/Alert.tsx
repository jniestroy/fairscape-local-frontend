import React from "react";
import styled from "styled-components";

type AlertType = "error" | "success" | "info" | "warning";

interface AlertProps {
  type: AlertType;
  title?: string;
  message: string;
  onClose?: () => void;
}

const AlertContainer = styled.div<{ $type: AlertType }>`
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius};
  border: 1px solid;
  background-color: ${({ theme, $type }) => theme.colors[$type] + "20"};
  border-color: ${({ theme, $type }) => theme.colors[$type]};
  color: ${({ theme, $type }) => theme.colors[$type]};
  margin-bottom: ${({ theme }) => theme.spacing.md};
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const AlertContent = styled.div`
  flex-grow: 1;
`;

const AlertTitle = styled.h4`
  margin: 0 0 ${({ theme }) => theme.spacing.xs} 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: inherit;
`;

const AlertMessage = styled.p`
  margin: 0;
  font-size: 0.95rem;
  color: inherit;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: inherit;
  opacity: 0.7;
  font-size: 1.2rem;
  padding: 0;
  margin-left: ${({ theme }) => theme.spacing.md};
  &:hover {
    opacity: 1;
  }
`;

const Alert: React.FC<AlertProps> = ({ type, title, message, onClose }) => {
  return (
    <AlertContainer $type={type}>
      <AlertContent>
        {title && <AlertTitle>{title}</AlertTitle>}
        <AlertMessage>{message}</AlertMessage>
      </AlertContent>
      {onClose && (
        <CloseButton onClick={onClose} aria-label="Close Alert">
          ×
        </CloseButton>
      )}
    </AlertContainer>
  );
};

export default Alert;
