class cena1 extends Phaser.Scene{
    constructor(){
        super('Fase1')  // Nome pela qual vamos referenciar essa classe
    }

    preload(){  // Metodo que vai carregar os nossos recursos
        this.load.image('fundo', 'imgs/sky.png')  // Fundo do cenario
        this.load.image('chao', 'imgs/chao1.png')
        this.load.spritesheet('player', 'imgs/player.png', {frameWidth: 32, frameHeight: 28}) // Animação do player
    }

    create(){  // Metodo que configura e cria esses recursos
        // Cenario
        this.fundo = this.add.image(0,0 , 'fundo').setOrigin(0)
        this.fundo.displayWidth = window.innerWidth
        this.fundo.displayHeight = window.innerHeight

        // Player
        this.player = this.physics.add.sprite(window.innerWidth*0.3,window.innerHeight*0.8, 'player') // Criando e colocando Fisica no Player
        .setCollideWorldBounds(true) // Impede dele "passar" da tela (colisão)
        .setScale(6) // Aumenta a escala da pixel art do player
        this.player.canJump = true // Player pode pular

        // Setinhas
        this.control = this.input.keyboard.createCursorKeys()  // Controla os eventos disparados pelo teclado
        
        // WASD
        this.keys = this.input.keyboard.addKeys({
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            up: Phaser.Input.Keyboard.KeyCodes.SPACE,
            down: Phaser.Input.Keyboard.KeyCodes.S
        })

        // Chão (provisório)
        this.platforms = this.physics.add.staticGroup()
        this.platforms.create(0,940, 'chao')
        .setScale(window.innerWidth/36,3)
        .setOrigin(0,1)
        .refreshBody()
        this.physics.add.collider(this.player, this.platforms) // Colisão

        // Plataformas
        this.platforms.create(800,700, 'chao').setScale(6,4).setOrigin(0,1).refreshBody()


    }

    update(){
        // Movimentação 
        if(this.keys.left.isDown || this.control.left.isDown){
            this.player.setVelocityX(-350)
        }else if(this.keys.right.isDown || this.control.right.isDown){
            this.player.setVelocityX(350)
        }else {
            this.player.setVelocityX(0)
        }

        if(this.keys.up.isDown || this.control.up.isDown && this.player.canJump){
            this.player.setVelocityY(-500)
            this.player.canJump = false
        }

        if(!this.keys.up.isDown || !this.control.left.isDown && !this.player.canJump){
            this.player.canJump = true
        }
    }
}