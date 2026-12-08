import { useEffect, useState } from 'react';
import { css } from '@emotion/css';
import { DeleteOutline } from '@mui/icons-material';
import { Checkbox, IconButton, Input, TextField } from '@mui/material';
import { useEditorStore } from 'dmeditor/core/main/store';
import { DataListSettings } from 'dmeditor/core/utility';
import { NumberInput } from 'dmeditor/core/utility/settings/number-input/NumberInput';
import { PropertyItem, Ranger } from 'dmeditor/core/utils';

import { EntityFormField } from './entity';

export const FieldSettings = (props: { data: EntityFormField; path: (string | number)[] }) => {
  const fieldType = props.data.type;
  const [defaultInputKey, setDefaultInputKey] = useState(0);

  const { updateBlockByPath } = useEditorStore();

  const changeDefaultValue = (v) => {
    updateBlockByPath(props.path, (blockData: EntityFormField) => {
      blockData.defaultValue = v;
    });
  };

  const updateOptions = (v) => {
    updateBlockByPath(props.path, (blockData: EntityFormField) => {
      blockData.options = v;
    });
  };

  const updateRow = (v) => {
    updateBlockByPath(props.path, (blockData: EntityFormField) => {
      blockData.rows = v;
    });
  };

  const changeFileFormat = (v) => {
    updateBlockByPath(props.path, (blockData: EntityFormField) => {
      blockData.params = { ...blockData.params, fileFormat: v };
    });
  };

  const changeFileButtonText = (v: string) => {
    updateBlockByPath(props.path, (blockData: EntityFormField) => {
      blockData.fileButtonText = v;
    });
  };

  return (
    <div>
      <div>
        {(fieldType === 'text' ||
          fieldType === 'textarea' ||
          fieldType === 'date' ||
          fieldType === 'time') && (
          <PropertyItem label="Default value">
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <TextField
                key={defaultInputKey}
                sx={{ flex: 1 }}
                type={fieldType === 'date' || fieldType === 'time' ? fieldType : 'text'}
                defaultValue={props.data.defaultValue ?? ''}
                onChange={(e) => {
                  changeDefaultValue(e.target.value);
                }}
              />
              <IconButton
                size="small"
                title="Empty"
                onClick={() => {
                  changeDefaultValue('');
                  setDefaultInputKey((key) => key + 1);
                }}
              >
                <DeleteOutline />
              </IconButton>
            </div>
          </PropertyItem>
        )}
        {fieldType === 'textarea' && (
          <PropertyItem label="Rows">
            <Ranger
              min={3}
              max={30}
              defaultValue={props.data.rows}
              onChange={(v) => updateRow(v)}
            />
          </PropertyItem>
        )}
        {fieldType === 'checkbox' && (
          <PropertyItem label="Default checked">
            <Checkbox
              onChange={(e) => {
                changeDefaultValue(e.target.checked);
              }}
            />
          </PropertyItem>
        )}
        {(fieldType === 'select' || fieldType === 'radio') && (
          <div>
            <DataListSettings
              schema={[
                { name: 'Text', identifier: 'text', type: 'text' },
                { name: 'Value', identifier: 'value', type: 'text' },
                { name: 'Default', identifier: 'isDefault', type: 'radio' },
              ]}
              data={props.data.options || []}
              onChange={(data) => {
                updateOptions(data);
              }}
            />
          </div>
        )}
        {fieldType === 'file' && (
          <div>
            <PropertyItem
              label="Allowed formats"
              description="Separated by comma(,) eg. image/*, .doc, .pdf"
            >
              <TextField
                defaultValue={props.data.params?.fileFormat || '*'}
                onBlur={(e) => {
                  changeFileFormat(e.target.value);
                }}
              />
            </PropertyItem>
            <PropertyItem
              label="Button text"
              description="Replaces the browser file button. The selected file name is shown beside it."
            >
              <TextField
                defaultValue={props.data.fileButtonText || ''}
                onChange={(e) => {
                  changeFileButtonText(e.target.value);
                }}
              />
            </PropertyItem>
          </div>
        )}
      </div>
    </div>
  );
};
