const lessons = [
  "Ser honesto com seus sentimentos é dificil, mas vale a pena",
  "Evitar pensar sobre o futuro é uma pessima decisão, não precisa ficar ansioso, mas tambem não pode ignorar algo inevitavel então é bom se planejar",
  "Muita coisa se esclarece quando vc genuinamente tentar se colocar no lugar de outra pessoa, parar um pouco e se dispor a isso ajuda de mais",
  "Não vale a pena perder sua personalidade pra manter um relacionamento",
  "A zona de conforto vai acabar te frustando",
  "Não existe dor que nunca acabe e nem felicidade que dure para sempre",
  'É importante cuidar das suas amizades, não precisa se falar todo dia, mas um "lembrei de ti vamos fazer alguma coisa pra botar o papo em dia" somos seres sociaveis',
  "Você não precisa ver todas a mulheres como interesse romantico, isso impede de conhecer melhor a outra PESSOA",
  "Se eu quiser ter sucesso na programação eu tenho que dedicar varias horas do meu dia com constancia, é dificil mesmo",
];

export default function Home() {
  return (
    <main>
      <h1>Algumas coisas que eu aprendi até meus 24 anos</h1>
      <ul>
        {lessons.map((lesson) => (
          <li key={lesson}>{lesson}</li>
        ))}
      </ul>
    </main>
  );
}
