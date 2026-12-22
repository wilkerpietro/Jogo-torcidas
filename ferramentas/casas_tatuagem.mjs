/* AS CASAS DAS TATUAGENS na textura da pele (512 × 512): [x, y, largura,
   altura] em pixels, no pedaço do tronco e das pernas, que a roupa cobre.
   Quem pinta é pintar_tatuagens.mjs; quem acha o lugar no corpo é
   afinar_cabeca.mjs (`tatuar`); e o jogo escolhe a casa em
   cenario3d/js/bonecos3_cena.js (`TATUAGENS`, os mesmos números). */
export const CASAS = {
  braco: [[86, 50, 117, 160], [205, 50, 117, 160], [86, 212, 117, 160], [205, 212, 117, 160]],
  pescoco: [[86, 375, 236, 67], [4, 445, 188, 65], [195, 445, 186, 65]]
};
/* o tamanho do desenho aberto: em volta × de alto */
export const BRACO_CM = [28, 35], PESCOCO_CM = [36, 16];
