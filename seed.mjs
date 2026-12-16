export const settings={
  address:'Novo naselje, Novi Sad',phone:'',whatsapp:'',viber:'',email:'',hours:'',
  instagram:'',logo:'',story:'',bank:'',fee:'',demo:true
};
// Početni katalog je predlog za pregled i izmene u panelu.
export const products=[
  ['ljiljani','Ružičasta korpa','korpe',5900,'Ljiljani, kale i ruže u pletenoj korpi, sa slatkim iznenađenjem i ukrasnom trakom.',[0,2,4]],
  ['masna','Lila mašna','svece',3400,'Cvetovi od voska u beloj rebrastoj posudi, sa ljubičastom mašnom i sitnim ružičastim detaljima.',[0,1,2]],
  ['lale','Šarene lale','cvece',2600,'Raznobojne lale, mirisno zelenilo i nežan ružičasti omot. Boje lala zavise od sezonske ponude.',[1,2,3,4]],
  ['kajsija','Dodir kajsije','svece',3200,'Sveće u boji kajsije i slonovače, sa suvim cvećem u visokoj kutiji.',[1,3,4]],
  ['srce','Ljubičasto srce','svece',2900,'Cvetovi od voska i malo srce u tonovima ljubičaste, u okrugloj beloj posudi.',[0,3]],
  ['ananas','Ukrasni ananas','biljke',2500,'Sobna biljka dugih zelenih listova sa ukrasnim plodom. U ponudi je jedna biljka u saksiji.',[1,2,4]],
  ['ciklama','Ciklama','svece',2800,'Nizak aranžman sa belim i ljubičastim cvetnim svećama i ukrasnim zelenilom.',[0,1,3]],
].map(([id,name,cat,price,description,moods])=>({id,name,cat,price,description,moods,image:'/media/'+id+'.jpg',oldPrice:0,available:true,custom:cat!=='biljke',large:0}));
