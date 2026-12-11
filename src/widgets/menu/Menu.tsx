import { useEffect, useRef, useState } from 'react';
import { MenuOutlined } from '@mui/icons-material';
import { Popover } from '@mui/material';
import { useDevice } from 'dmeditor/core/hooks/useDeivce';
import { i18n } from 'dmeditor/core/i18n';
import { useEditorStore, useGlobalVars } from 'dmeditor/core/main/store';
import { DME, DMEData } from 'dmeditor/core/types';
import { DataListSettings, RenderToSetting } from 'dmeditor/core/utility';
import { getWidgetStyleClass, getWidgetStyleClasses } from 'dmeditor/core/utils';

import { EntityMenu } from './enitity';
import { MenuContainer, MenuItem, MenuPopoverPanel, MenuToggle } from './style';

export const Menu = (props: DME.WidgetRenderProps<EntityMenu>) => {
  const {
    blockNode: { data },
    styleClasses,
    mode,
    path,
    active,
  } = props;

  const [currentMenu, setCurrrentMenu] = useState(data.menuList[0].identifier);
  const { vars, setVar, removeVar } = useGlobalVars();

  const { updateBlockByPath } = useEditorStore();

  const identifier = data.settings?.general?.identifier || '';

  const selectMenu = (identifierValue: string) => {
    setCurrrentMenu(identifierValue);
    setInternalVar(identifierValue);
  };

  const updateList = (listData: EntityMenu['menuList']) => {
    updateBlockByPath(path, (block: EntityMenu) => {
      block.menuList = listData;
    });
  };

  const setInternalVar = (identifierValue: string) => {
    setVar('_' + props.blockNode.id, identifierValue);
  };

  const [locationFileName, setLocationFileName] = useState('./');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const device = useDevice();
  const mobileShownAs = data.settings?.mobileShownAs || '';
  const showHamburger = device === 'mobile' && mobileShownAs === 'popover';
  const popoverId = 'dme-menu-popover-' + props.blockNode.id;

  useEffect(() => {
    setLocationFileName(window.location.pathname);
  }, []);

  useEffect(() => {
    if (data.menuList.length > 0) {
      selectMenu(data.loadedMenu || data.menuList[0].identifier);
    }

    return () => {
      selectMenu('');
      setVar(identifier, '');
    };
  }, []);

  useEffect(() => {
    if (!showHamburger) {
      setPopoverOpen(false);
    }
  }, [showHamburger]);

  useEffect(() => {
    const container = toggleRef.current?.closest('.dme-block-container') as HTMLElement | null;
    if (!showHamburger || !container) {
      return;
    }
    const previous = {
      position: container.style.position,
      top: container.style.top,
      zIndex: container.style.zIndex,
      backgroundColor: container.style.backgroundColor,
    };
    container.style.position = 'sticky';
    container.style.top = '0px';
    container.style.zIndex = '3';
    container.style.backgroundColor = '#ffffff';
    return () => {
      container.style.position = previous.position;
      container.style.top = previous.top;
      container.style.zIndex = previous.zIndex;
      container.style.backgroundColor = previous.backgroundColor;
    };
  }, [showHamburger]);

  const closePopover = () => setPopoverOpen(false);

  const renderMenuList = (direction = data.settings?.direction) => (
    <MenuContainer
      className={getWidgetStyleClass(styleClasses, 'container')}
      color={data.settings?.color}
    >
      {data.menuList.map((item, index) => (
        <MenuItem
          key={item.identifier || index}
          className={getWidgetStyleClass(styleClasses, 'menuitem')}
          direction={direction}
          style={direction === 'vertical' ? { display: 'block' } : undefined}
        >
          {item.identifier ? (
            <a
              href={locationFileName + '?' + identifier + '=' + item.identifier}
              onClick={(e) => {
                if (mode === 'edit') {
                  e.preventDefault();
                  selectMenu(item.identifier);
                }
                if (showHamburger) {
                  closePopover();
                }
              }}
              className={getWidgetStyleClasses(
                styleClasses,
                item.identifier === currentMenu ? ['menuitem-link', 'current'] : ['menuitem-link'],
              )}
            >
              {item.text}
            </a>
          ) : (
            <span>{item.text}</span>
          )}
        </MenuItem>
      ))}
    </MenuContainer>
  );

  return (
    <div>
      {mode === 'edit' && active && (
        <RenderToSetting>
          <DataListSettings
            schema={[
              { name: 'Text', identifier: 'text', type: 'text' },
              { name: 'Identifier/Value', identifier: 'identifier', type: 'text' },
            ]}
            data={data.menuList}
            onChange={updateList}
          />
          {vars[identifier] && (
            <div>
              <label>Selected identifier: </label>
              <span>
                {identifier}={vars[identifier]}
              </span>
            </div>
          )}
        </RenderToSetting>
      )}
      {showHamburger ? (
        <>
          <MenuToggle
            ref={toggleRef}
            type="button"
            color={data.settings?.color}
            className={getWidgetStyleClass(styleClasses, 'toggle')}
            aria-label={i18n('Open menu')}
            aria-haspopup="menu"
            aria-expanded={popoverOpen}
            aria-controls={popoverId}
            onClick={() => setPopoverOpen(true)}
          >
            <MenuOutlined />
          </MenuToggle>
          <Popover
            open={popoverOpen}
            anchorEl={toggleRef.current}
            onClose={closePopover}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            disableScrollLock
            disableEnforceFocus={mode === 'edit'}
          >
            <MenuPopoverPanel
              id={popoverId}
              className={getWidgetStyleClass(styleClasses, 'popover')}
            >
              {renderMenuList('vertical')}
            </MenuPopoverPanel>
          </Popover>
        </>
      ) : (
        renderMenuList()
      )}
    </div>
  );
};

//validation
export const serverSideLoad: DME.ServerSideLoadFunction<EntityMenu> = async (block, { query }) => {
  if (query) {
    const menuIdentifier = query[block.data.settings?.general?.identifier || ''];
    if (menuIdentifier) {
      const menu = block.data.menuList.find((item) => item.identifier === menuIdentifier);
      if (!menu) {
        throw 404; //not found
      }
      block.data.loadedMenu = menu.identifier;
      return { value: menu.identifier };
    } else {
      const menu = block.data.menuList[0];
      return { value: menu.identifier };
    }
  }
  return {};
};
