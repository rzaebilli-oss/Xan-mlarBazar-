import { Link } from 'react-router-dom'

export default function About() {
  return (
    <div className="form-narrow" style={{ maxWidth: 760 }}>
      <h1 className="page-title">Sayt haqqında</h1>

      <div className="panel">
        <p>
          🌸 <strong>XanımlarBazarı</strong> — xanımların hər kateqoriyada məhsul paylaşıb sata biləcəyi onlayn
          bazardır. Saytda <strong>onlayn ödəniş qəbul edilmir</strong> və <strong>heç kimdən komissiya tutulmur</strong>.
          Pul alıcıdan birbaşa satıcının kartına köçürülür.
        </p>
      </div>

      <div className="panel">
        <h2 className="section-title" style={{ marginTop: 0 }}>
          Sifariş necə işləyir?
        </h2>
        <ol className="steps">
          <li>Alıcı məhsulu seçib pul ödəmədən sifariş verir.</li>
          <li>
            Alıcıya bildiriş və mesaj gedir: «Sifarişiniz verildi. Sifarişin tam dəqiqləşdirilməsi üçün satıcı tezliklə
            sizinlə əlaqə saxlayacaq.»
          </li>
          <li>Satıcıya bildiriş və email gedir: «Yeni sifarişiniz var.»</li>
          <li>
            Satıcı «Satıcı paneli → Sifarişlər» bölməsində sifarişin detallarına baxır: alıcının adı, soyadı, ünvanı,
            telefon nömrələri, məhsul, ölçü, rəng.
          </li>
          <li>
            Satıcı alıcıya zəng edərək sifarişi dəqiqləşdirir və pulun öz kartına köçürülməsini xahiş edir.
          </li>
          <li>
            Satıcı sifarişin statusunu dəyişir: Yeni / Əlaqə saxlanıldı / Ödəniş alındı / Ləğv edildi. Status
            dəyişəndə alıcıya bildiriş gedir.
          </li>
        </ol>
      </div>

      <div className="panel">
        <h2 className="section-title" style={{ marginTop: 0 }}>
          Satıcı olmaq
        </h2>
        <p className="note">
          Hər istifadəçi həm alıcı, həm də satıcı ola bilər. Satıcı olmaq üçün email və şifrənizi təsdiqləyir və pulun
          köçürüləcəyi <strong>16 rəqəmli kart nömrəsini</strong> daxil edirsiniz. Kart nömrəsi şifrələnərək saxlanılır
          və yalnız sizə görünür. Kartı sonradan «Satıcı paneli → Kartım» bölməsində dəyişə bilərsiniz.
        </p>
        <Link to="/become-seller" className="btn mt">
          Satıcı ol
        </Link>
      </div>
    </div>
  )
}
