# Life OS para Android e iOS

A versão móvel usa o mesmo index.html do site. O Capacitor acrescenta GPS em segundo plano durante uma corrida e notificações agendadas no aparelho. A instalação móvel tem armazenamento próprio. Para levar dados do navegador ao app, use a exportação e importação do Life OS.

## Preparar os projetos

Na pasta mobile, com Node.js 22 ou superior:

    npm ci
    npm run sync

No Android, abra o projeto com `npx cap open android` (Android Studio, JDK 21, Android SDK 35). Para um APK de teste no Linux ou macOS, execute `cd android && ./gradlew assembleDebug`. A saída fica em `app/build/outputs/apk/debug/`.

No macOS com Xcode 16+, execute `npx cap open ios`, selecione a equipe de assinatura no alvo App e escolha um iPhone. O projeto usa Swift Package Manager. Repita a sincronização depois de alterar o site.

## Verificar no aparelho

Inicie uma corrida ao ar livre, permita a localização e, no Android, as notificações. Bloqueie a tela, percorra um trecho e reabra o app. Confira o traçado, o tempo medido e o encerramento do uso do GPS ao finalizar. O Android exibe uma notificação de serviço durante a corrida. Forçar a parada do aplicativo encerra a coleta.

Em Notificações do sistema, ative os lembretes locais. Crie uma tarefa com horário próximo, feche a interface e confira o aviso. Ao alterar ou concluir a tarefa, o app atualiza os avisos pendentes. A fila comporta os próximos 60 avisos em até 60 dias. O sistema operacional pode adiar a entrega por economia de bateria.
