// Tek Node sürecindeki dosya değişiklikleri, önceki yazma bitince başlar.
let son = Promise.resolve();
export function sirali(islem) {
  return (req, res) => {
    const sonuc = son.then(() => islem(req, res));
    son = sonuc.catch(() => {});
    return sonuc;
  };
}
