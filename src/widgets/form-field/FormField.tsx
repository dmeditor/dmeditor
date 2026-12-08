import { useEffect, useRef, useState } from 'react';
import { useEditorStore, useGlobalVars } from 'dmeditor/core/main/store';
import { RenderToSetting } from 'dmeditor/core/utility';

import type { DME } from '../../core/types';
import { getWidgetStyleClass } from '../../core/utils';
import { EntityFormField } from './entity';
import { FieldSettings } from './FieldSetting';
import { FileControl, FormRow } from './styled';

export const FormField = (props: DME.WidgetRenderProps<EntityFormField>) => {
  const { blockNode, styleClasses, mode, path } = props;

  const { data } = blockNode;

  const { vars } = useGlobalVars();

  const feedbacks = vars['__formfield-feedback'] || {};

  const { updateBlockByPath } = useEditorStore();

  const feedbackMessage = feedbacks[data.identifier];

  const queryValue =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get(data.identifier)
      : null;
  const defaultValue = queryValue ? queryValue : data.defaultValue;
  const readOnly = !!data.readOnly;

  const previousType = useRef<string>(data.type);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState('');

  useEffect(() => {
    const form = fileInputRef.current?.form;
    if (!form) {
      return;
    }
    const clearFileName = () => setSelectedFileName('');
    form.addEventListener('reset', clearFileName);
    return () => form.removeEventListener('reset', clearFileName);
  }, [data.fileButtonText]);

  useEffect(() => {
    //when switching
    if (data.type !== previousType.current) {
      updateBlockByPath(props.path, (blockData: EntityFormField) => {
        const defaultList = [{ text: 'Option', value: 'option', isDefault: true }];
        blockData.defaultValue = undefined;
        blockData.options = ['select', 'radio'].includes(data.type) ? defaultList : undefined;
        blockData.rows = undefined;
      });
      previousType.current = data.type;
    }
  }, [data.type]);

  return (
    <div>
      {mode === 'edit' && props.active && (
        <RenderToSetting containerId="form-field-type" blockId={blockNode.id}>
          <FieldSettings key={data.type} data={data} path={path} />
        </RenderToSetting>
      )}
      <FormRow
        newLine={data.newLine}
        labelWidth={data.settings?.labelWidth}
        className={feedbackMessage !== undefined ? getWidgetStyleClass(styleClasses, 'error') : ''}
      >
        <label>
          {data.label}
          {data.required && <span className={getWidgetStyleClass(styleClasses, 'required')}>*</span>}
          :{' '}
        </label>
        <div>
          {data.type === 'text' && (
            <input
              key={String(defaultValue ?? '')}
              className={getWidgetStyleClass(styleClasses, 'input-text')}
              placeholder={data.placeHolder}
              name={data.identifier}
              defaultValue={defaultValue}
              readOnly={readOnly}
            />
          )}
          {(data.type === 'date' || data.type === 'time') && (
            <input
              key={String(defaultValue ?? '')}
              type={data.type}
              className={getWidgetStyleClass(
                styleClasses,
                data.type === 'date' ? 'input-date' : 'input-time',
              )}
              name={data.identifier}
              defaultValue={defaultValue}
              readOnly={readOnly}
            />
          )}
          {data.type === 'checkbox' && (
            <>
              <input
                type="checkbox"
                className={getWidgetStyleClass(styleClasses, 'input-checkbox')}
                key={defaultValue + ''}
                name={data.identifier}
                value={'1'}
                defaultChecked={defaultValue ? true : false}
                disabled={readOnly}
              />
              {readOnly && defaultValue ? (
                <input type="hidden" name={data.identifier} value="1" />
              ) : null}
            </>
          )}
          {data.type === 'radio' && (
            <div>
              {data.options && (
                <>
                  {data.options.map((item) => (
                    <label
                      key={item.value as string}
                      className={getWidgetStyleClass(styleClasses, 'input-radio-label')}
                    >
                      <input
                        className={getWidgetStyleClass(styleClasses, 'input-radio')}
                        type="radio"
                        key={item.isDefault}
                        name={data.identifier}
                        value={item.value as string}
                        defaultChecked={item.isDefault ? true : false}
                        disabled={readOnly}
                      />
                      {readOnly && item.isDefault ? (
                        <input type="hidden" name={data.identifier} value={item.value as string} />
                      ) : null}
                      {item.text}
                    </label>
                  ))}
                </>
              )}
              {!data.options && <div>Please input options</div>}
            </div>
          )}
          {data.type === 'select' && (
            <div>
              {data.options && (
                <>
                  <select
                    name={data.identifier}
                    defaultValue={defaultValue}
                    className={getWidgetStyleClass(styleClasses, 'input-select')}
                    disabled={readOnly}
                  >
                    {data.options.map((item) => (
                      <option
                        key={item.value as string}
                        selected={!defaultValue && item.isDefault ? true : undefined}
                        value={item.value}
                      >
                        {item.text}
                      </option>
                    ))}
                  </select>
                  {readOnly && (
                    <input
                      type="hidden"
                      name={data.identifier}
                      value={
                        defaultValue !== undefined && defaultValue !== ''
                          ? defaultValue
                          : ((data.options.find((item) => item.isDefault)?.value as string) ??
                            (data.options[0]?.value as string) ??
                            '')
                      }
                    />
                  )}
                </>
              )}
              {!data.options && <div>Please input options</div>}
            </div>
          )}
          {data.type === 'textarea' && (
            <textarea
              key={String(defaultValue ?? '')}
              className={getWidgetStyleClass(styleClasses, 'input-textarea')}
              placeholder={data.placeHolder}
              name={data.identifier}
              rows={data.rows || 3}
              defaultValue={defaultValue}
              readOnly={readOnly}
            ></textarea>
          )}
          {data.type === 'file' &&
            (data.fileButtonText ? (
              <FileControl>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={data.params?.fileFormat || '*'}
                  className={getWidgetStyleClass(styleClasses, 'input-file')}
                  name={data.identifier}
                  disabled={readOnly}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    setSelectedFileName(file?.name || '');
                  }}
                />
                <span className={getWidgetStyleClass(styleClasses, 'input-file-button')}>
                  {data.fileButtonText}
                </span>
                <span className={getWidgetStyleClass(styleClasses, 'input-file-text')}>
                  {selectedFileName}
                </span>
              </FileControl>
            ) : (
              <input
                type="file"
                accept={data.params?.fileFormat || '*'}
                className={getWidgetStyleClass(styleClasses, 'input-file')}
                key={data.defaultValue + ''}
                name={data.identifier}
                disabled={readOnly}
              />
            ))}
        </div>
      </FormRow>
      {feedbackMessage && (
        <div className={getWidgetStyleClass(styleClasses, 'error-message')}>
          {feedbackMessage}
        </div>
      )}
    </div>
  );
};
