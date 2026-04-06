import { atom } from 'recoil';
import { UserInfo } from '@/types/user';
// import { recoilPersist } from 'recoil-persist';
// const { persistAtom } = recoilPersist();

export const userStateAtom = atom<UserInfo | null>({
  key: 'userState',
  default: null,
  // default: {
  //   id: '1',
  //   email: 'mock@example.com',
  //   name: '김현경',
  //   mobileNumber: '01012345678',
  //   role: 'USER',
  // },
  effects: [
    ({ setSelf, onSet }) => {
      if (typeof window !== 'undefined') {
        const saved = sessionStorage.getItem('userState');
        if (saved) {
          setSelf(JSON.parse(saved));
        }

        onSet((newValue) => {
          if (newValue === null) {
            sessionStorage.removeItem('userState');
          } else {
            sessionStorage.setItem('userState', JSON.stringify(newValue));
          }
        });
      }
    },
  ],
});
