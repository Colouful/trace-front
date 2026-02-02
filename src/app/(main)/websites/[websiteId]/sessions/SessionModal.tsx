import { Button, Column, Dialog, Icon, Modal, Row, type ModalProps } from "@umami/react-zen";
import { X } from "lucide-react";
import { SessionProfile } from "@/app/(main)/websites/[websiteId]/sessions/SessionProfile";
import { useNavigation } from "@/components/hooks";

export interface SessionModalProps extends ModalProps {
  websiteId: string;
}

export function SessionModal({ websiteId, ...props }: SessionModalProps) {
  const {
    router,
    query: { session },
    updateParams,
  } = useNavigation();
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      router.push(updateParams({ session: undefined }));
    }
  };

  return (
    <Modal
      placement="bottom"
      offset="80px"
      isOpen={!!session}
      onOpenChange={handleOpenChange}
      isDismissable
      {...props}
    >
      <Column
        height="100%"
        maxWidth="1320px"
        style={{
          margin: "0 auto",
        }}
      >
        <Dialog variant="sheet" style={{ borderRadius: 10, display: "flex", flexDirection: "column", height: "100%" }}>
          {({ close }) => (
            <>
              <Row
                justifyContent="flex-end"
                padding="4"
                style={{
                  flexShrink: 0,
                  backgroundColor: "var(--base1)",
                  borderBottom: "1px solid var(--base4)",
                }}
              >
                <Button onPress={() => close()} variant="quiet">
                  <Icon>
                    <X />
                  </Icon>
                </Button>
              </Row>
              
              <Column 
                padding="6" 
                style={{ 
                  flex: 1, 
                  overflow: "auto" 
                }}
              >
                <SessionProfile
                  websiteId={websiteId}
                  sessionId={session}
                />
              </Column>
            </>
          )}
        </Dialog>
      </Column>
    </Modal>
  );
}
