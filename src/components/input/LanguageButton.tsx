import { Button, Column, Dialog, Icon, MenuTrigger, Popover, Text } from '@umami/react-zen';
import { Globe } from 'lucide-react';
import { useLocale } from '@/components/hooks';
import { languages } from '@/lib/lang';

export function LanguageButton() {
  const { locale, saveLocale } = useLocale();
  const items = Object.keys(languages).map(key => ({ ...languages[key], value: key }));

  function handleSelect(value: string) {
    saveLocale(value);
  }

  return (
    <MenuTrigger key="language">
      <Button variant="quiet">
        <Icon>
          <Globe />
        </Icon>
      </Button>
      <Popover placement="bottom end">
        <Dialog variant="menu">
          <Column minWidth="120px" gap="0">
            {items.map(({ value, label }) => {
              return (
                <Button
                  key={value}
                  variant="quiet"
                  onPress={() => handleSelect(value)}
                  style={{ width: '100%', justifyContent: 'flex-start' }}
                >
                  <Text
                    weight={value === locale ? 'bold' : 'medium'}
                    color={value === locale ? undefined : 'muted'}
                  >
                    {label}
                  </Text>
                </Button>
              );
            })}
          </Column>
        </Dialog>
      </Popover>
    </MenuTrigger>
  );
}
