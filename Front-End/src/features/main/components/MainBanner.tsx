import Image from 'next/image';

export default function MainBanner() {
  return (
    <div>
      <Image
        src={'/mock/mainBanner.png'}
        alt="mainBannerImage"
        width={1000}
        height={35}
        className="object-cover"
        priority //화면에 처음보이는 LCP후보에게는 priority를 줘야함
      />
    </div>
  );
}
