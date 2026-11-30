export interface LegalSettings {
  reviewed: boolean;
  lastUpdated: string;
  governingLawCity: string;
  grievanceOfficer: {
    name: string;
    email: string;
    phone: string;
    responseDays: number;
  };
  minimumAge: number;
  dataRetentionYears: number;
  consultation: {
    freeCancelBeforeHours: number;
  };
  products: {
    reportIssueWithinDays: number;
    acceptsChangeOfMindReturns: boolean;
    changeOfMindReturnDays: number;
  };
  refundProcessingDays: string;
  dispatchWithinDays: number;
}

export const legalSettings: LegalSettings = {
  reviewed: false,
  lastUpdated: "REPLACE_ME",
  governingLawCity: "REPLACE_ME",
  grievanceOfficer: {
    name: "REPLACE_ME",
    email: "REPLACE_ME@example.com",
    phone: "REPLACE_ME",
    responseDays: 7,
  },
  minimumAge: 18,
  dataRetentionYears: 3,
  consultation: {
    freeCancelBeforeHours: 24,
  },
  products: {
    reportIssueWithinDays: 7,
    acceptsChangeOfMindReturns: false,
    changeOfMindReturnDays: 7,
  },
  refundProcessingDays: "5 to 7 working days",
  dispatchWithinDays: 2,
};
