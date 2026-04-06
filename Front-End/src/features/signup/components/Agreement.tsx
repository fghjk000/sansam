import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

type Agreements = {
  terms: boolean;
  privacy: boolean;
  marketing: boolean;
  sms: boolean;
};

interface AgreementProps {
  agreements: Agreements;
  setAgreements: (next: Agreements) => void;
  emailAgree: boolean;
  setEmailAgree: (agree: boolean) => void;
}

export const Agreement = ({
  agreements,
  setAgreements,
  emailAgree,
  setEmailAgree,
}: AgreementProps) => {
  const isAllChecked =
    agreements.terms && agreements.privacy && agreements.marketing && agreements.sms && emailAgree;

  const handleAllCheck = (state: boolean) => {
    setAgreements({
      terms: state,
      privacy: state,
      marketing: state,
      sms: state,
    });
    setEmailAgree(state);
  };

  const handleChange = (list: keyof typeof agreements, checked: boolean) => {
    setAgreements({ ...agreements, [list]: checked });
  };
  return (
    <div className="items-center justify-center space-y-10 text-lg">
      <div className="flex flex-row items-center space-x-3">
        <input
          type="checkbox"
          className="size-4"
          checked={isAllChecked}
          onChange={(e) => handleAllCheck(e.target.checked)}
        />
        <h1>모든 약관을 확인하고 전체 동의합니다.</h1>
      </div>
      <hr />
      <div className="flex flex-col space-y-6">
        <label>
          <input
            type="checkbox"
            className="size-4"
            checked={agreements.terms}
            onChange={(e) => handleChange('terms', e.target.checked)}
          />
          <span> 이용약관 동의 (필수)</span>
        </label>
        <label>
          <input
            type="checkbox"
            className="size-4"
            checked={agreements.privacy}
            onChange={(e) => handleChange('privacy', e.target.checked)}
          />
          <span> 개인정보 수집 및 이용 동의 (필수)</span>
        </label>
        <label>
          <input
            type="checkbox"
            className="size-4"
            checked={agreements.marketing}
            onChange={(e) => handleChange('marketing', e.target.checked)}
          />
          <span> 쇼핑정보 수신 동의 (필수)</span>
        </label>
        <div className="ml-8 flex flex-row gap-4">
          <label>
            <input
              type="checkbox"
              className="size-4"
              checked={agreements.sms}
              onChange={(e) => handleChange('sms', e.target.checked)}
            />
            <span> SMS 수신 동의 (선택)</span>
          </label>
          <label>
            <input
              type="checkbox"
              className="size-4"
              checked={emailAgree}
              onChange={(e) => setEmailAgree(e.target.checked)}
            />
            <span> 이메일 수신 동의 (선택)</span>
          </label>
        </div>
      </div>
    </div>
  );
};
