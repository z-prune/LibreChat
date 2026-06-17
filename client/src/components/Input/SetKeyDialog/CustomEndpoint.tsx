import { Label, Textarea } from '@librechat/client';
import { EModelEndpoint, openAICompatibleEndpointNames } from 'librechat-data-provider';
import { useFormContext, Controller } from 'react-hook-form';
import InputWithLabel from './InputWithLabel';
import { useLocalize } from '~/hooks';

const CustomEndpoint = ({
  endpoint,
  userProvideURL,
}: {
  endpoint: EModelEndpoint | string;
  userProvideURL?: boolean | null;
}) => {
  const { control } = useFormContext();
  const localize = useLocalize();
  const endpointLabel = endpoint;
  const showManualModels = openAICompatibleEndpointNames.includes(endpoint);

  return (
    <form className="flex-wrap">
      <Controller
        name="apiKey"
        control={control}
        render={({ field }) => (
          <InputWithLabel
            id="apiKey"
            {...field}
            label={`${endpointLabel} API Key`}
            labelClassName="mb-1"
            inputClassName="mb-2"
            secret
          />
        )}
      />
      {userProvideURL && (
        <Controller
          name="baseURL"
          control={control}
          render={({ field }) => (
            <InputWithLabel
              id="baseURL"
              {...field}
              label={`${endpointLabel} API Base URL (/v1)`}
              labelClassName="mb-1"
            />
          )}
        />
      )}
      {showManualModels && (
        <Controller
          name="models"
          control={control}
          render={({ field }) => (
            <>
              <div className="mb-1 mt-4 flex flex-row">
                <Label htmlFor="models" className="text-left text-sm font-medium">
                  {`${endpointLabel} ${localize('com_endpoint_config_models_label')}`}
                </Label>
              </div>
              <div className="h-1" />
              <Textarea
                id="models"
                data-testid="input-models"
                {...field}
                value={field.value ?? ''}
                placeholder={localize('com_endpoint_config_models_placeholder')}
                className="mb-2 min-h-20"
              />
              <small className="text-xs text-text-secondary">
                {localize('com_endpoint_config_models_help')}
              </small>
            </>
          )}
        />
      )}
    </form>
  );
};

export default CustomEndpoint;
