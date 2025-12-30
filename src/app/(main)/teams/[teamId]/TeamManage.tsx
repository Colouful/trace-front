import { Button, Dialog, DialogTrigger, Modal } from '@umami/react-zen';
import { useNavigate } from 'react-router-dom';
import { ActionForm } from '@/components/common/ActionForm';
import { useMessages, useModified } from '@/components/hooks';
import { TeamDeleteForm } from './TeamDeleteForm';

export function TeamManage({ teamId }: { teamId: string }) {
  const { formatMessage, labels, messages } = useMessages();
  const navigate = useNavigate();
  const { touch } = useModified();

  const handleLeave = async () => {
    touch('teams');
    navigate('/settings/teams');
  };

  return (
    <ActionForm
      label={formatMessage(labels.deleteTeam)}
      description={formatMessage(messages.deleteTeamWarning)}
    >
      <DialogTrigger>
        <Button variant="danger">{formatMessage(labels.delete)}</Button>
        <Modal>
          <Dialog title={formatMessage(labels.deleteTeam)} style={{ width: 400 }}>
            {({ close }) => <TeamDeleteForm teamId={teamId} onSave={handleLeave} onClose={close} />}
          </Dialog>
        </Modal>
      </DialogTrigger>
    </ActionForm>
  );
}
