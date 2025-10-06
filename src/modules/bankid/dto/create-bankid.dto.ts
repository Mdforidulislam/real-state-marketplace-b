export class CreateBankidDto {
  endUserIp: string;
  returnUrl: string;
  userVisibleData?: string;
  userVisibleDataFormat?: 'plaintext' | 'simpleMarkdownV1';
  returnRisk?: boolean;
  personalNumber?: string;
}
