let game

window.onload = () => {  // Quando a página carregar ela vai criar essa variavel que seria as configs do jogo como tamanho e diferentes cenas
    const config = {
        type: Phaser.Canvas,  // Da pra usar AUTO tambem inves de Canvas
        width: window.innerWidth,
        height: window.innerHeight,
        scene: [cena1],
        physics: {  // Adiciona fisica no jogo
            default: 'arcade',
            arcade: {
                gravity: {y: 1000}
            }
        },
        pixelArt: true // Remove o efeito de blur (borrar a sprite)
    }

    game = new Phaser.Game(config)
}