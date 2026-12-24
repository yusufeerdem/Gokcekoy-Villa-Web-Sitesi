# Kapı, pencere ve eşya düzeni. kapi: (eksen, sabit, başlangıç, bitiş, menteşe a|b, açıldığı yön +1|-1); eksen 'y' yatay, 'x' dikey duvar.
# gecit: kapısız açıklık. pencere: (kenar, başlangıç, bitiş, boydan boya mı). koy(eşya, x, y, dönüş, ...)
def saksilar(*L): [koy(bitki, x, y, 0, r, SAKSI) for x, y, r in L]
def gokce_zemin():
    # salon ve yemek
    koy(hali, 3.2, 8.5, 0, 4.2, 3.4); koy(kanepe, 3.2, 7.0, 0, 3., None, (HARDAL, YOSUNK), 1); koy(sehpa, 2.8, 8.45, 0, 1.2, .7, False, KOYUM); koy(koltuk, 2.0, 9.95, 170, GRIA, yas=YOSUNK); koy(koltuk, 3.5, 9.95, 188, GRIA, yas=HARDAL)
    koy(yemek, 7.1, 8.3, 90, 2.6, 1., 4); koy(bitki, .5, 10.45, 0, .36); koy(kitaplik, 1.6, 5.26, 0, 2.6); koy(bitki, 8.5, 5.5, 0, .32)
    # mutfak
    koy(tezgah, 13.62, 8.3, 90, 5.0, .62, evye=.4, ocak=-.85, boy=1.3); koy(ada, 11.6, 8.5, 90, 2.7, 1.1); [koy(tabure, 10.78, 7.65 + i * .85) for i in range(3)]
    # ebeveyn süiti
    koy(hali, 18.0, 7.1, 0, 3.2, 2.5); yataklik(18.0, 6.12, 0, 1.8, ortu=YOSUNK); koy(ahsapkoltuk, 15.1, 9.9, 200); koy(ahsapkoltuk, 16.5, 9.9, 160); koy(sehpa, 15.8, 9.75, 0, .5, .5); koy(bitki, 19.5, 10.4, 0, .34)
    koy(gardirop, 15.36, 2.1, 270, 3.9, .56); koy(gardirop, 16.66, 1.75, 90, 3.3, .5)
    koy(kuvet, 18.5, .72, 0, 1.8, .85, True); koy(banyodolabi, 19.72, 2.55, 90, 1.8, 2); koy(dus, 19.4, 4.38, 180, 1.1, 1.12, cam='sag'); koy(klozet, 17.38, 2.3, 270)
    # yatak odaları ve banyo
    koy(hali, 1.6, 2.2, 0, 2.2, 2.6); yataklik(1.1, 2.2, 270, ortu=HARDAL); koy(gardirop, 4.14, 1.95, 90, 3.4); koy(bitki, .45, 4.5, 0, .28)
    koy(kuvet, 5.75, .45, 0, 1.75, .74); koy(banyodolabi, 4.82, 2.5, 270, 1.4); koy(klozet, 6.6, 2.4, 90)
    koy(hali, 8.6, 2.0, 0, 2.2, 2.6); yataklik(8.1, 2.0, 270); koy(gardirop, 8.9, 4.65, 180, 3.4); koy(calisma, 11.08, 1.7, 90, 1.4)
    # antre
    koy(portmanto, 14.72, 2.2, 90, 2.4); koy(hali, 13.2, 2.8, 0, 1.2, 3., JUT); koy(bitki, 11.95, .5, 0, .3)
    # teras ve havuz
    koy(kanepe, 3.4, 12.2, 0, 2.6, KETEN, (HARDAL, YOSUNK)); koy(ahsapkoltuk, 1.5, 13.1, 270); koy(ahsapkoltuk, 5.3, 13.1, 90); koy(sehpa, 3.4, 13.35, 0, 1.2, .65, False)
    koy(yemek, 11.4, 12.9, 0, 2.6, 1., 4, 1); koy(ahsapkoltuk, 16.6, 12.7, 260); koy(ahsapkoltuk, 18.5, 12.7, 100); koy(sehpa, 17.55, 12.7, 0, .55, .55)
    [koy(sezlong, x, 17.0, 0) for x in (16.1, 17.4, 18.7)]; koy(semsiye, 16.75, 16.3); koy(zeytin, 1.3, 17.2, 0, 1.05); koy(begonvil, 7.9, 11.75); koy(begonvil, 14.35, 11.75); koy(begonvil, .5, 11.8)
    [koy(lavanta, .5 + i * .5, 19.05) for i in range(4)]; koy(zeytin, 19.3, 14.7, 0, .7); saksilar((15.6, 19.0, .28), (19.5, 19.0, .28))
def lodos_zemin():
    koy(hali, 3.5, 7.4, 0, 4.2, 3.2); koy(kanepe, 3.5, 6.0, 0, 3., None, (HARDAL, YOSUNK), 1); koy(sehpa, 3.1, 7.4, 0, 1.2, .7, False, KOYUM); koy(koltuk, 2.3, 8.95, 172, GRIA, yas=YOSUNK); koy(koltuk, 3.8, 8.95, 188, GRIA, yas=HARDAL)
    koy(kitaplik, 2.9, 4.26, 0, 4.4); koy(bitki, .5, 9.45, 0, .36); koy(bitki, 7.4, 9.45, 0, .34)
    koy(yemek, 9.9, 7.1, 90, 2.6, 1., 4)
    koy(tezgah, 15.62, 7.1, 90, 5.2, .62, evye=.3, ocak=-.95, boy=1.3); koy(ada, 13.75, 7.3, 90, 2.5, 1.); [koy(tabure, 12.98, 6.5 + i * .8) for i in range(3)]
    koy(hali, 1.6, 1.65, 0, 2.2, 2.3); yataklik(1.1, 1.65, 270, 1.5, ortu=HARDAL); koy(gardirop, 2.9, 3.64, 180, 2.4); koy(koltuk, 4.3, .7, 35, YOSUNK)
    merdiven(7.0, 9.2, True); koy(portmanto, 5.3, 1.35, 270, 2.2); koy(hali, 10.6, 2.0, 0, 1.2, 2.4, JUT); koy(bitki, 9.6, .45, 0, .26)
    koy(klozet, 13.0, .42); koy(banyodolabi, 13.7, 2.0, 90, 1.2); koy(bitki, 13.6, 3.55, 0, .26)
    koy(kiler, 14.26, 1.6, 270, 3.0); koy(kiler, 15.8, 1.7, 90, 3.0)
    koy(kanepe, 3.2, 11.05, 0, 2.6, KETEN, (HARDAL, YOSUNK)); koy(ahsapkoltuk, 1.2, 11.9, 270); koy(ahsapkoltuk, 5.2, 11.9, 90); koy(sehpa, 3.2, 12.2, 0, 1.2, .65, False); koy(yemek, 10.2, 11.7, 0, 2.6, 1., 4, 1)
    koy(begonvil, 7.3, 10.8); koy(begonvil, 13.2, 10.8); koy(zeytin, 14.9, 11.8, 0, .85); koy(zeytin, 1.0, 15.6, 0, .85); [koy(lavanta, .45 + i * .5, 17.6) for i in range(3)]
    [koy(narenciye, x, y, 0, .78) for x in (13.6, 16.3) for y in (14.6, 16.5)]; koy(narenciye, 14.95, 15.55, 0, .6)
def lodos_ust():
    koy(hali, 2.1, 7.2, 0, 3.2, 2.5); yataklik(2.1, 6.14, 0, 1.8, ortu=YOSUNK); koy(ahsapkoltuk, 4.4, 8.9, 200); koy(ahsapkoltuk, 5.45, 7.9, 100); koy(bitki, .5, 9.4, 0, .34)
    koy(gardirop, 3.38, 1.8, 270, 3.4); koy(gardirop, 5.62, 1.75, 90, 3.3); koy(puf, 4.5, 2.2)
    koy(kuvet, 1.5, .72, 0, 1.8, .85, True); koy(banyodolabi, .28, 2.5, 270, 1.7, 2); koy(dus, .62, 4.38, 180, 1.12, 1.12, cam='sol'); koy(klozet, 2.6, 2.3, 90)
    koy(hali, 8.4, 7.9, 0, 2.2, 2.6); yataklik(8.9, 7.9, 90, ortu=HARDAL); koy(gardirop, 6.36, 7.9, 270, 2.8)
    koy(hali, 12.4, 7.8, 0, 2.2, 2.6); yataklik(12.9, 7.8, 90); koy(gardirop, 12.7, 5.36, 0, 2.3); koy(calisma, 10.42, 8.3, 270, 1.3)
    merdiven(6.1, 8.3, False); koy(hali, 9.2, 3.8, 0, 2.6, 1.3, JUT); koy(konsol, 9.6, .28, 0, 1.4, .36); koy(bitki, 8.7, .45, 0, .24)
    koy(tezgah, 11.95, .37, 0, 1.6, .58, evye=0); koy(makine, 13.07, .38); koy(makine, 13.68, .38)
    koy(dus, 13.4, 2.64, 0, 1.08, 1.12, cam='sol'); koy(banyodolabi, 11.98, 2.34, 0, 1.5); koy(klozet, 13.0, 4.55, 180)
    koy(ahsapkoltuk, 1.8, 11.1, 270); koy(ahsapkoltuk, 3.8, 11.1, 90); koy(sehpa, 2.8, 11.1, 0, .55, .55); koy(bistro, 8.2, 11.15, 0, 2, .7); koy(begonvil, .5, 10.8); koy(begonvil, 13.4, 10.85); saksilar((6.0, 11.5, .26), (10.6, 11.5, .26))
def poyraz_zemin():
    koy(hali, 4.3, 7.4, 0, 5., 3.6); koy(kanepe, 4.3, 5.9, 0, 3.2); koy(kanepe, 6.5, 7.5, 90, 2.3, None, (YOSUNK, HARDAL)); koy(koltuk, 2.0, 7.0, 275, YOSUNK); koy(koltuk, 2.0, 8.2, 265, YOSUNK); koy(sehpa, 4.2, 7.55, 0, 1.5, .85, False, KOYUM)
    koy(kitaplik, 6.9, 4.26, 0, 3.); koy(kitaplik, 1.9, 4.26, 0, 3.); koy(bitki, .5, 9.45, 0, .38); koy(konsol, 4.4, 9.4, 180, 1.8, .4); koy(bitki, 9.0, 9.4, 0, .36)
    koy(yemek, 12.4, 7.1, 90, 3.2, 1.1, 5); koy(bitki, 14.5, 9.45, 0, .32)
    koy(tezgah, 21.62, 7.0, 90, 5.4, .62, evye=.3, ocak=-.5, boy=1.8); koy(ada, 18.9, 7.3, 90, 3.2, 1.2); [koy(tabure, 18.02, 6.2 + i * .75) for i in range(4)]; koy(bitki, 15.55, 9.45, 0, .34)
    koy(hali, 1.6, 1.7, 0, 2.2, 2.5); yataklik(1.1, 1.75, 270, ortu=HARDAL); koy(gardirop, 4.62, 1.55, 90, 2.8)
    koy(dus, 5.64, .65, 0, 1.1, 1.12, cam='sag'); koy(klozet, 7.3, .42); koy(banyodolabi, 5.34, 2.7, 270, 1.4)
    merdiven(10.8, 13.0, True); koy(hali, 9.4, 2.2, 0, 1.3, 2.6, JUT); koy(portmanto, 14.68, 1.8, 90, 2.4); koy(bitki, 10.4, .45, 0, .26)
    koy(kiler, 15.26, 1.8, 270, 3.2); koy(kiler, 17.74, 1.8, 90, 3.2); koy(tezgah, 16.5, .37, 0, 1.7, .58)
    koy(tezgah, 21.62, 1.9, 90, 3.4, .6, evye=.3); koy(makine, 18.4, .9, 270); koy(makine, 18.4, 1.55, 270); koy(gardirop, 19.6, .36, 0, 1.5)
    koy(kanepe, 3.6, 11.15, 0, 3., KETEN, (HARDAL, YOSUNK)); koy(ahsapkoltuk, 1.4, 12.2, 270); koy(ahsapkoltuk, 5.8, 12.2, 90); koy(sehpa, 3.6, 12.4, 0, 1.4, .7, False); koy(yemek, 12.4, 11.9, 0, 3.2, 1.1, 5, 1)
    koy(begonvil, 8.2, 10.8); koy(begonvil, 16.2, 10.8); koy(zeytin, 20.6, 11.8, 0, 1.); [koy(sezlong, x, 16.1, 0) for x in (18.9, 20.1, 21.3)]; koy(semsiye, 19.5, 15.4); saksilar((18.4, 13.6, .28), (21.5, 17.7, .3)); [koy(lavanta, 18.5 + i * .5, 17.7) for i in range(4)]
def poyraz_ust():
    koy(hali, 2.4, 7.2, 0, 3.4, 2.5); yataklik(2.4, 6.14, 0, 1.9, ortu=YOSUNK); koy(ahsapkoltuk, 5.2, 8.9, 200); koy(ahsapkoltuk, 6.4, 8.0, 100); koy(sehpa, 5.7, 7.9, 0, .5, .5); koy(bitki, .5, 9.4, 0, .36)
    koy(gardirop, 4.38, 1.8, 270, 3.4); koy(gardirop, 6.62, 1.75, 90, 3.3); koy(puf, 5.5, 2.2)
    koy(kuvet, 2.0, .75, 0, 1.9, .9, True); koy(banyodolabi, .28, 2.6, 270, 1.9, 2); koy(dus, .64, 4.38, 180, 1.14, 1.12, cam='sol'); koy(klozet, 3.6, 2.3, 90)
    koy(hali, 9.4, 7.9, 0, 2.2, 2.6); yataklik(9.9, 7.9, 90, ortu=HARDAL); koy(gardirop, 7.36, 7.9, 270, 2.8)
    koy(hali, 13.4, 7.8, 0, 2.2, 2.6); yataklik(13.9, 7.8, 90); koy(gardirop, 13.6, 5.36, 0, 2.5); koy(calisma, 11.42, 8.3, 270, 1.3)
    koy(hali, 18.4, 7.8, 0, 2.4, 2.8); yataklik(18.9, 7.8, 90, 1.8, ortu=YOSUNK); koy(gardirop, 18.2, 5.36, 0, 3.2); koy(calisma, 15.42, 8.2, 270, 1.4); koy(bitki, 15.5, 9.45, 0, .3)
    merdiven(9.8, 12.0, False); koy(hali, 9.4, 4.0, 0, 3.4, 1.2, JUT); koy(kitaplik, 7.25, 1.6, 270, 2.4); koy(koltuk, 8.7, 1.0, 20, YOSUNK, yas=HARDAL)
    koy(kuvet, 12.45, 1.6, 270, 1.75, .74); koy(banyodolabi, 14.2, .3, 0, 1.6, 2); koy(klozet, 15.6, .95, 90); koy(dus, 15.38, 3.05, 180, 1.1, 1.05, cam='sag')
    koy(kuvet, 18.0, .72, 0, 1.8, .85, True); koy(banyodolabi, 19.72, 2.6, 90, 1.7, 2); koy(dus, 19.38, 4.38, 180, 1.12, 1.12, cam='sag'); koy(klozet, 16.4, 2.2, 270)
    koy(ahsapkoltuk, 2.2, 11.4, 270); koy(ahsapkoltuk, 4.4, 11.4, 90); koy(sehpa, 3.3, 11.4, 0, .6, .6); koy(bistro, 9.6, 11.5, 0, 2, .7); koy(bistro, 17.6, 11.5, 0, 2, .7); koy(begonvil, .5, 10.85); koy(begonvil, 19.4, 10.85); saksilar((6.9, 11.9, .28), (13.2, 11.9, .28))
YAPI = {
 ('gokce', 'Zemin kat'): dict(dose=gokce_zemin, giris=(12.7, 13.75),
  kapi=[('y', 5, 3.45, 4.35, 'b', -1), ('y', 5, 5.3, 6.2, 'a', -1), ('x', 11.5, 3.9, 4.8, 'b', -1), ('y', 5, 14.08, 14.98, 'a', 1), ('x', 17, 3.75, 4.65, 'b', 1)],
  gecit=[('y', 5, 11.75, 13.8), ('y', 5, 15.55, 16.45), ('x', 9, 6.1, 10.3)],
  pencere=[('alt', .5, 8.5, 1), ('alt', 9.6, 13.2, 1), ('alt', 14.7, 19.4, 1), ('sol', 6.6, 9.6, 1), ('ust', 1.3, 3.4, 0), ('ust', 5.3, 6.2, 0), ('ust', 8.2, 10.3, 0), ('ust', 17.8, 19.2, 0), ('sag', 8., 10., 0)]),
 ('lodos', 'Zemin kat'): dict(dose=lodos_zemin, giris=(10.1, 11.15),
  kapi=[('x', 5, 2.95, 3.85, 'b', -1), ('x', 12, 2.75, 3.6, 'b', 1), ('y', 4, 14.6, 15.5, 'a', -1)],
  gecit=[('y', 4, 6.4, 11.4), ('x', 8, 4, 10), ('x', 12, 5.1, 9.3)],
  pencere=[('alt', .6, 7.4, 1), ('alt', 8.5, 11.5, 1), ('alt', 12.6, 15.2, 1), ('sol', 5.6, 8.8, 1), ('ust', 1.6, 3.6, 0), ('ust', 12.6, 13.4, 0), ('sag', 6.0, 8.0, 0)]),
 ('lodos', '1. kat'): dict(dose=lodos_ust,
  kapi=[('x', 6, 3.85, 4.75, 'b', -1), ('x', 3, 3.85, 4.75, 'b', -1), ('y', 5, 7.2, 8.1, 'a', 1), ('y', 5, 10.08, 10.95, 'a', 1), ('x', 11, 3.7, 4.6, 'b', 1), ('x', 11, 1.0, 1.85, 'b', 1)],
  gecit=[('y', 5, 4.3, 5.3)],
  pencere=[('alt', .6, 5.4, 1), ('alt', 6.5, 9.5, 1), ('alt', 10.5, 13.5, 1), ('sol', 7.4, 9.2, 0), ('ust', .9, 2.1, 0), ('ust', 6.4, 8., 0), ('ust', 12.2, 13.2, 0), ('sag', 3.4, 4.4, 0)]),
 ('poyraz', 'Zemin kat'): dict(dose=poyraz_zemin, giris=(8.85, 9.95),
  kapi=[('y', 4, 3.95, 4.85, 'b', -1), ('x', 8, 2.95, 3.85, 'b', -1), ('y', 4, 16.05, 16.95, 'a', -1), ('y', 4, 18.6, 19.5, 'a', -1)],
  gecit=[('y', 4, 8.7, 14.4), ('x', 10, 4, 10), ('x', 15, 5.1, 9.2)],
  pencere=[('alt', .6, 9.4, 1), ('alt', 10.5, 14.5, 1), ('alt', 15.6, 21.2, 1), ('sol', 5.4, 9., 1), ('ust', 1.5, 3.5, 0), ('ust', 6.1, 6.9, 0), ('ust', 13.5, 14.5, 0), ('ust', 20.0, 21.0, 0), ('sag', 6., 8., 0)]),
 ('poyraz', '1. kat'): dict(dose=poyraz_ust,
  kapi=[('x', 7, 3.85, 4.75, 'b', -1), ('x', 4, 3.85, 4.75, 'b', -1), ('y', 5, 8.2, 9.1, 'a', 1), ('y', 5, 11.08, 11.95, 'a', 1), ('y', 5, 15.08, 15.95, 'a', 1), ('y', 3.7, 13.2, 14.1, 'a', -1), ('x', 16, 3.9, 4.8, 'b', 1)],
  gecit=[('y', 5, 5.3, 6.3), ('x', 12, 3.7, 5)],
  pencere=[('alt', .6, 6.4, 1), ('alt', 7.5, 10.5, 1), ('alt', 11.5, 14.5, 1), ('alt', 15.6, 19.4, 1), ('sol', 7.4, 9.2, 0), ('ust', 1.4, 2.6, 0), ('ust', 8.0, 9.4, 0), ('ust', 13.6, 14.8, 0), ('ust', 17.4, 18.6, 0)]),
}
