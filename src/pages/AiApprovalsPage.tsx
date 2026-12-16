import AppLayout from '@/components/AppLayout';
import AiApprovalsList from '@/components/ai-approvals/AiApprovalsList';
import { useFeatureSwitch } from '@/hooks/useFeatureSwitch';
import { SWITCHES } from '@/lib/featureSwitches';

export default function AiApprovalsPage() {
  const on = useFeatureSwitch(SWITCHES.aiApprovals);
  return (
    <AppLayout>
      <div className="space-y-4 max-w-4xl">
        {on ? <>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold">Aprovações AI</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Emails e links de pagamento propostos pelos agentes. Nada é enviado sem aprovação.</p>
          </div>
          <AiApprovalsList />
        </> : <p className="text-sm text-muted-foreground">Aprovações AI desativadas por agora</p>}
      </div>
    </AppLayout>
  );
}
