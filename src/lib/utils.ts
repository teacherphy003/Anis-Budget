import { format, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';

export const formatThaiDate = (iso: string) => {
  return format(parseISO(iso), 'd MMMM yyyy', { locale: th });
};

export const bahtText = (amount: number): string => {
  const numberText = [
    'ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'
  ];
  const unitText = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

  if (amount === 0) return 'ศูนย์บาทถ้วน';

  const integerPart = Math.floor(amount);
  const decimalPart = Math.round((amount - integerPart) * 100);

  let result = '';

  const processChunk = (num: number) => {
    let chunkResult = '';
    const numStr = num.toString();
    const len = numStr.length;
    for (let i = 0; i < len; i++) {
      const digit = parseInt(numStr[i]);
      const pos = len - i - 1;
      if (digit !== 0) {
        if (pos % 6 === 1 && digit === 1) {
          chunkResult += 'สิบ';
        } else if (pos % 6 === 1 && digit === 2) {
          chunkResult += 'ยี่สิบ';
        } else if (pos % 6 === 0 && digit === 1 && len > 1 && i === len - 1) {
          chunkResult += 'เอ็ด';
        } else {
          chunkResult += numberText[digit] + unitText[pos % 6];
        }
      }
      if (pos % 6 === 0 && pos > 0 && i < len - 1) {
        chunkResult += 'ล้าน';
      }
    }
    return chunkResult;
  };

  result = processChunk(integerPart);
  if (result) result += 'บาท';

  if (decimalPart === 0) {
    result += 'ถ้วน';
  } else {
    result += processChunk(decimalPart) + 'สตางค์';
  }

  return result;
};
