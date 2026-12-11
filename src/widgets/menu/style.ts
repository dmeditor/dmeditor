import styled from '@emotion/styled';

export const MenuContainer = styled.ul<{ color?: string }>`
  list-style: none;
  margin: 0px;
  padding: 0px;
  a,
  a:hover,
  span {
    ${(props) => (props.color ? { color: props.color } : {})}
  }
`;

export const MenuItem = styled.li<{ direction?: 'horizontal' | 'vertical' }>`
  display: ${(props) => (props.direction === 'vertical' ? 'block' : 'inline-block')};
`;

export const MenuToggle = styled.button<{ color?: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  margin: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  color: ${(props) => props.color || 'inherit'};
  line-height: 0;
`;

export const MenuPopoverPanel = styled.div`
  min-width: 160px;
  max-width: min(280px, calc(100vw - 32px));
  max-height: min(70vh, 360px);
  overflow: auto;
  box-sizing: border-box;
  padding: 4px 0;
`;
